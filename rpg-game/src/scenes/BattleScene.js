import Phaser from 'phaser';
import { SKILLS, LEVEL_TABLE } from '../data/GameData.js';

const STATE = {
  PLAYER_TURN: 'player_turn',
  ENEMY_TURN:  'enemy_turn',
  ANIMATING:   'animating',
  RESULT:      'result',
};

export class BattleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BattleScene' });
  }

  init(data) {
    this.player         = { ...data.player };
    this.skills         = data.skills || [];
    this.flags          = data.flags  || {};
    this.monster        = { ...data.monster };
    this.area           = data.area;
    this.bossClearEvent = data.bossClearEvent || null;
    this.state          = STATE.ANIMATING;
    this.menuIdx        = 0;
    this.subMenuIdx     = 0;
    this.subMenu        = null;
    this.guardActive    = false;
    this.originalPlayerDef = this.player.defense;
  }

  create() {
    const { width, height } = this.scale;

    // 背景
    this.createBackground();

    // モンスタースプライト
    this.monsterImg = this.add.image(width * 0.62, height * 0.32, `monster_${this.monster.id}`)
      .setScale(2).setDepth(5);
    this.monsterShake = 0;

    // プレイヤーウィンドウ（右下）
    this.createPlayerPanel();

    // コマンドウィンドウ
    this.createCommandWindow();

    // バトルログウィンドウ
    this.createLogWindow();

    // キーボード
    this.keys = this.input.keyboard.addKeys({
      up:    Phaser.Input.Keyboard.KeyCodes.UP,
      down:  Phaser.Input.Keyboard.KeyCodes.DOWN,
      left:  Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      z:     Phaser.Input.Keyboard.KeyCodes.Z,
      enter: Phaser.Input.Keyboard.KeyCodes.ENTER,
      x:     Phaser.Input.Keyboard.KeyCodes.X,
      esc:   Phaser.Input.Keyboard.KeyCodes.ESC,
    });
    this.canInput = false;

    // バトル開始演出
    this.cameras.main.fadeIn(300);
    this.log(`${this.monster.name}が現れた！`);
    this.time.delayedCall(900, () => {
      this.state = STATE.PLAYER_TURN;
      this.canInput = true;
      this.updateCommandWindow();
    });
  }

  createBackground() {
    const { width, height } = this.scale;
    const bg = this.add.graphics();
    const bgColor = this.area === 'dungeon' ? [0x111122, 0x222233] : [0x334422, 0x445533];
    bg.fillGradientStyle(bgColor[0], bgColor[0], bgColor[1], bgColor[1], 1);
    bg.fillRect(0, 0, width, height);

    // 地面ライン
    bg.fillStyle(this.area === 'dungeon' ? 0x333344 : 0x557733, 1);
    bg.fillRect(0, height * 0.55, width, height * 0.45);
    bg.fillStyle(this.area === 'dungeon' ? 0x444455 : 0x668844, 1);
    bg.fillRect(0, height * 0.55, width, 4);
  }

  createPlayerPanel() {
    const { width, height } = this.scale;
    this.playerPanel = this.add.graphics().setDepth(10);
    this.playerHpBar = this.add.graphics().setDepth(11);
    this.playerMpBar = this.add.graphics().setDepth(11);
    this.playerText  = this.add.text(0, 0, '', {
      fontSize: '13px', color: '#ffffff', stroke: '#000', strokeThickness: 3,
    }).setDepth(12);
    this.updatePlayerPanel();
  }

  updatePlayerPanel() {
    const { width, height } = this.scale;
    const p = this.player;
    const px = width * 0.55, py = height * 0.6;
    const pw = width * 0.42, ph = 80;

    this.playerPanel.clear();
    this.playerPanel.fillStyle(0x000033, 0.85);
    this.playerPanel.fillRoundedRect(px, py, pw, ph, 8);
    this.playerPanel.lineStyle(2, 0x4488ff, 1);
    this.playerPanel.strokeRoundedRect(px, py, pw, ph, 8);

    this.playerHpBar.clear();
    this.playerHpBar.fillStyle(0x333333, 1);
    this.playerHpBar.fillRect(px + 60, py + 12, pw - 68, 10);
    this.playerHpBar.fillStyle(p.hp / p.maxHp > 0.3 ? 0x22cc44 : 0xee2222, 1);
    this.playerHpBar.fillRect(px + 60, py + 12, (pw - 68) * Math.max(0, p.hp / p.maxHp), 10);

    this.playerMpBar.clear();
    this.playerMpBar.fillStyle(0x333333, 1);
    this.playerMpBar.fillRect(px + 60, py + 32, pw - 68, 10);
    this.playerMpBar.fillStyle(0x2266ff, 1);
    this.playerMpBar.fillRect(px + 60, py + 32, (pw - 68) * Math.max(0, p.mp / p.maxMp), 10);

    this.playerText.setPosition(px + 8, py + 6).setText(
      `${p.name} Lv.${p.level}\nHP ${p.hp}/${p.maxHp}\nMP ${p.mp}/${p.maxMp}`
    );
  }

  createCommandWindow() {
    const { width, height } = this.scale;
    const cx = 8, cy = height * 0.6;
    const cw = width * 0.5 - 16, ch = 80;

    this.cmdPanel = this.add.graphics().setDepth(10);
    this.cmdText  = this.add.text(0, 0, '', {
      fontSize: '15px', color: '#ffffff', stroke: '#000', strokeThickness: 3,
      lineSpacing: 6,
    }).setDepth(12);

    this.cmdPanel.fillStyle(0x000033, 0.85);
    this.cmdPanel.fillRoundedRect(cx, cy, cw, ch, 8);
    this.cmdPanel.lineStyle(2, 0x4488ff, 1);
    this.cmdPanel.strokeRoundedRect(cx, cy, cw, ch, 8);
    this.cmdText.setPosition(cx + 10, cy + 8);
  }

  updateCommandWindow() {
    const commands = ['攻撃', 'スキル', '防御', '逃げる'];
    let txt = '';
    commands.forEach((cmd, i) => {
      txt += (i === this.menuIdx ? '▶ ' : '  ') + cmd + '\n';
    });
    this.cmdText.setText(txt.trim());
  }

  createLogWindow() {
    const { width, height } = this.scale;
    this.logPanel = this.add.graphics().setDepth(10);
    this.logPanel.fillStyle(0x001100, 0.8);
    this.logPanel.fillRoundedRect(8, 8, width - 16, 50, 8);
    this.logPanel.lineStyle(2, 0x227722, 1);
    this.logPanel.strokeRoundedRect(8, 8, width - 16, 50, 8);

    this.logText = this.add.text(18, 14, '', {
      fontSize: '14px', color: '#aaffaa', stroke: '#000', strokeThickness: 3,
      wordWrap: { width: width - 40 },
    }).setDepth(12);
  }

  log(msg) {
    this.logText.setText(msg);
  }

  // モンスターHPバー
  getOrCreateMonsterHpBar() {
    if (!this.monsterHpPanel) {
      const { width, height } = this.scale;
      this.monsterHpPanel = this.add.graphics().setDepth(8);
      this.monsterHpBarG  = this.add.graphics().setDepth(9);
      this.monsterHpText  = this.add.text(0, 0, '', {
        fontSize: '12px', color: '#ffddaa', stroke: '#000', strokeThickness: 3,
      }).setDepth(9);
    }
    const { width } = this.scale;
    const mx = width * 0.38, my = height * 0.52;
    const mw = 180, mh = 28;

    this.monsterHpPanel.clear();
    this.monsterHpPanel.fillStyle(0x000000, 0.7);
    this.monsterHpPanel.fillRoundedRect(mx - mw / 2, my, mw, mh, 6);

    this.monsterHpBarG.clear();
    this.monsterHpBarG.fillStyle(0x333333, 1);
    this.monsterHpBarG.fillRect(mx - mw / 2 + 4, my + 14, mw - 8, 8);
    const ratio = Math.max(0, this.monster.hp / this.monster.maxHp);
    this.monsterHpBarG.fillStyle(ratio > 0.3 ? 0xee5511 : 0xee1111, 1);
    this.monsterHpBarG.fillRect(mx - mw / 2 + 4, my + 14, (mw - 8) * ratio, 8);

    this.monsterHpText.setPosition(mx - mw / 2 + 6, my + 2)
      .setText(`${this.monster.name}  HP ${this.monster.hp}/${this.monster.maxHp}`);
  }

  update() {
    if (!this.canInput || this.state !== STATE.PLAYER_TURN) return;

    const { keys } = this;

    if (this.subMenu) {
      this.handleSubMenu();
      return;
    }

    if (Phaser.Input.Keyboard.JustDown(keys.up)) {
      this.menuIdx = (this.menuIdx - 1 + 4) % 4;
      this.updateCommandWindow();
    }
    if (Phaser.Input.Keyboard.JustDown(keys.down)) {
      this.menuIdx = (this.menuIdx + 1) % 4;
      this.updateCommandWindow();
    }
    if (Phaser.Input.Keyboard.JustDown(keys.z) || Phaser.Input.Keyboard.JustDown(keys.enter)) {
      this.executePlayerAction();
    }
  }

  handleSubMenu() {
    const { keys } = this;
    const items = this.subMenu === 'skill' ? this.skills : [];
    if (items.length === 0) return;

    if (Phaser.Input.Keyboard.JustDown(keys.up)) {
      this.subMenuIdx = (this.subMenuIdx - 1 + items.length) % items.length;
      this.updateSubMenuWindow();
    }
    if (Phaser.Input.Keyboard.JustDown(keys.down)) {
      this.subMenuIdx = (this.subMenuIdx + 1) % items.length;
      this.updateSubMenuWindow();
    }
    if (Phaser.Input.Keyboard.JustDown(keys.z) || Phaser.Input.Keyboard.JustDown(keys.enter)) {
      this.executeSkill(items[this.subMenuIdx]);
      this.closeSubMenu();
    }
    if (Phaser.Input.Keyboard.JustDown(keys.x) || Phaser.Input.Keyboard.JustDown(keys.esc)) {
      this.closeSubMenu();
    }
  }

  executePlayerAction() {
    const actions = ['attack', 'skill', 'guard', 'run'];
    const action = actions[this.menuIdx];
    this.canInput = false;
    this.state = STATE.ANIMATING;

    if (action === 'attack') {
      this.doPlayerAttack();
    } else if (action === 'skill') {
      if (this.skills.length === 0) {
        this.log('使えるスキルがない！');
        this.time.delayedCall(800, () => {
          this.state = STATE.PLAYER_TURN;
          this.canInput = true;
        });
        return;
      }
      this.openSkillMenu();
    } else if (action === 'guard') {
      this.doGuard();
    } else if (action === 'run') {
      this.tryRun();
    }
  }

  doPlayerAttack() {
    const dmg = Math.max(1, this.player.attack - Math.floor(this.monster.defense * 0.5)
      + Phaser.Math.Between(-3, 3));
    this.log(`${this.player.name}の攻撃！`);
    this.tweens.add({
      targets: this.monsterImg,
      x: this.monsterImg.x - 20,
      duration: 80,
      yoyo: true,
      repeat: 2,
      onComplete: () => {
        this.monster.hp = Math.max(0, this.monster.hp - dmg);
        this.log(`${this.monster.name}に ${dmg} のダメージ！`);
        this.getOrCreateMonsterHpBar();
        this.showDamageNumber(this.monsterImg.x, this.monsterImg.y, dmg, '#ffff00');
        this.time.delayedCall(1000, () => this.checkMonsterDead());
      },
    });
  }

  openSkillMenu() {
    this.subMenu = 'skill';
    this.subMenuIdx = 0;
    this.state = STATE.PLAYER_TURN;
    this.canInput = true;
    this.createSubMenuWindow();
    this.updateSubMenuWindow();
  }

  createSubMenuWindow() {
    const { width, height } = this.scale;
    const sw = 200, sh = this.skills.length * 32 + 16;
    const sx = 8, sy = height * 0.6 - sh - 8;

    this.subMenuPanel = this.add.graphics().setDepth(15);
    this.subMenuPanel.fillStyle(0x000044, 0.95);
    this.subMenuPanel.fillRoundedRect(sx, sy, sw, sh, 8);
    this.subMenuPanel.lineStyle(2, 0x88aaff, 1);
    this.subMenuPanel.strokeRoundedRect(sx, sy, sw, sh, 8);
    this.subMenuText = this.add.text(sx + 10, sy + 8, '', {
      fontSize: '14px', color: '#ffffff', stroke: '#000', strokeThickness: 3,
      lineSpacing: 8,
    }).setDepth(16);
  }

  updateSubMenuWindow() {
    let txt = '';
    this.skills.forEach((sk, i) => {
      const skill = SKILLS[sk];
      const prefix = i === this.subMenuIdx ? '▶ ' : '  ';
      txt += `${prefix}${skill.name} (MP:${skill.mpCost})\n`;
    });
    this.subMenuText.setText(txt.trim());
  }

  closeSubMenu() {
    this.subMenu = null;
    this.subMenuPanel && this.subMenuPanel.destroy();
    this.subMenuText && this.subMenuText.destroy();
    this.subMenuPanel = null;
    this.subMenuText = null;
    this.state = STATE.PLAYER_TURN;
    this.canInput = true;
    this.updateCommandWindow();
  }

  executeSkill(skillKey) {
    const skill = SKILLS[skillKey];
    if (!skill) return;

    if (this.player.mp < skill.mpCost) {
      this.log('MPが足りない！');
      this.time.delayedCall(800, () => {
        this.state = STATE.PLAYER_TURN;
        this.canInput = true;
      });
      return;
    }

    this.player.mp -= skill.mpCost;
    this.state = STATE.ANIMATING;
    this.canInput = false;
    this.updatePlayerPanel();

    if (skill.type === 'magic') {
      this.doMagicSkill(skill);
    } else if (skill.type === 'heal') {
      this.doHealSkill(skill);
    } else if (skill.type === 'guard') {
      this.doGuardSkill(skill);
    }
  }

  doMagicSkill(skill) {
    this.log(`${this.player.name}は ${skill.name} を唱えた！`);
    const dmg = Math.max(1, skill.damage - Math.floor(this.monster.defense * 0.2)
      + Phaser.Math.Between(-5, 5));

    // 魔法エフェクト
    const effect = this.add.circle(this.monsterImg.x, this.monsterImg.y, 10, 0xff8800, 0.9).setDepth(20);
    this.tweens.add({
      targets: effect,
      scaleX: 4, scaleY: 4,
      alpha: 0,
      duration: 500,
      onComplete: () => {
        effect.destroy();
        this.monster.hp = Math.max(0, this.monster.hp - dmg);
        this.log(`${this.monster.name}に ${dmg} の魔法ダメージ！`);
        this.getOrCreateMonsterHpBar();
        this.showDamageNumber(this.monsterImg.x, this.monsterImg.y, dmg, '#ff8800');
        this.time.delayedCall(1000, () => this.checkMonsterDead());
      },
    });
  }

  doHealSkill(skill) {
    const healed = Math.min(skill.heal, this.player.maxHp - this.player.hp);
    this.player.hp = Math.min(this.player.maxHp, this.player.hp + skill.heal);
    this.log(`HPが ${healed} 回復した！`);
    this.updatePlayerPanel();

    const effect = this.add.text(this.scale.width * 0.25, this.scale.height * 0.5,
      `+${healed}`, { fontSize: '24px', color: '#44ff88', stroke: '#000', strokeThickness: 4 })
      .setOrigin(0.5).setDepth(20);
    this.tweens.add({
      targets: effect,
      y: effect.y - 40,
      alpha: 0,
      duration: 1200,
      onComplete: () => {
        effect.destroy();
        this.time.delayedCall(200, () => this.doEnemyTurn());
      },
    });
  }

  doGuard() {
    this.guardActive = true;
    this.player.defense = Math.floor(this.player.defense * 1.5);
    this.log(`${this.player.name}は身を守る構えをとった！`);
    this.time.delayedCall(900, () => this.doEnemyTurn());
  }

  doGuardSkill(skill) {
    this.doGuard();
  }

  tryRun() {
    const chance = 0.5 + (this.player.speed - this.monster.speed) * 0.05;
    if (Math.random() < chance) {
      this.log('逃げ出した！');
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.stop();
        this.scene.wake('WorldScene', { player: this.player, skills: this.skills, flags: this.flags });
      });
    } else {
      this.log('逃げられなかった！');
      this.time.delayedCall(900, () => this.doEnemyTurn());
    }
  }

  checkMonsterDead() {
    if (this.monster.hp <= 0) {
      this.monster.hp = 0;
      this.getOrCreateMonsterHpBar();
      this.log(`${this.monster.name}を倒した！`);
      this.time.delayedCall(900, () => this.showVictory());
    } else {
      this.time.delayedCall(300, () => this.doEnemyTurn());
    }
  }

  doEnemyTurn() {
    this.state = STATE.ENEMY_TURN;
    this.time.delayedCall(400, () => {
      const action = this.chooseEnemyAction();
      this.executeEnemyAction(action);
    });
  }

  chooseEnemyAction() {
    const pattern = this.monster.aiPattern;
    if (pattern === 'boss') {
      const r = Math.random();
      if (r < 0.4) return 'heavy_attack';
      if (r < 0.7) return 'attack';
      return 'special';
    }
    if (pattern === 'aggressive') return Math.random() < 0.7 ? 'attack' : 'heavy_attack';
    if (pattern === 'defensive') return Math.random() < 0.6 ? 'attack' : 'guard';
    return 'attack';
  }

  executeEnemyAction(action) {
    if (action === 'attack') {
      const baseDmg = Math.max(1,
        this.monster.attack - Math.floor(this.player.defense * 0.5)
        + Phaser.Math.Between(-2, 2));
      const dmg = this.guardActive ? Math.floor(baseDmg * 0.5) : baseDmg;
      this.player.hp = Math.max(0, this.player.hp - dmg);
      this.log(`${this.monster.name}の攻撃！  ${this.player.name}に ${dmg} のダメージ！`);
      this.showDamageNumber(this.scale.width * 0.25, this.scale.height * 0.5, dmg, '#ff4444');
    } else if (action === 'heavy_attack') {
      const dmg = Math.max(1,
        Math.floor(this.monster.attack * 1.5) - Math.floor(this.player.defense * 0.3)
        + Phaser.Math.Between(-3, 3));
      this.player.hp = Math.max(0, this.player.hp - dmg);
      this.log(`${this.monster.name}の強攻撃！  ${this.player.name}に ${dmg} のダメージ！`);
      this.showDamageNumber(this.scale.width * 0.25, this.scale.height * 0.5, dmg, '#ff0000');
      this.cameras.main.shake(200, 0.01);
    } else if (action === 'special') {
      this.log(`${this.monster.name}は魔法を唱えた！`);
      const dmg = Math.max(1, Math.floor(this.monster.attack * 1.8));
      this.player.hp = Math.max(0, this.player.hp - dmg);
      this.showDamageNumber(this.scale.width * 0.25, this.scale.height * 0.5, dmg, '#ff00ff');
    } else if (action === 'guard') {
      this.log(`${this.monster.name}は防御の体勢をとった！`);
    }

    // ガード解除
    if (this.guardActive) {
      this.guardActive = false;
      this.player.defense = this.originalPlayerDef;
    }

    this.updatePlayerPanel();
    this.time.delayedCall(1200, () => {
      if (this.player.hp <= 0) {
        this.showGameOver();
      } else {
        this.state = STATE.PLAYER_TURN;
        this.canInput = true;
        this.log('コマンドを選んでください...');
      }
    });
  }

  showDamageNumber(x, y, dmg, color) {
    const t = this.add.text(x, y - 20, `-${dmg}`, {
      fontSize: '22px', color, stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(25);
    this.tweens.add({
      targets: t,
      y: y - 70, alpha: 0,
      duration: 1000,
      ease: 'Power2',
      onComplete: () => t.destroy(),
    });
  }

  showVictory() {
    const gainedExp  = this.monster.exp;
    const gainedGold = this.monster.gold;

    this.player.exp  += gainedExp;
    this.player.gold += gainedGold;

    let levelUpMsg = '';
    let leveledUpTo = null;
    while (this.player.exp >= this.player.nextExp && this.player.level < 10) {
      this.player.level++;
      const lv = LEVEL_TABLE.find(r => r.level === this.player.level);
      if (lv) {
        this.player.maxHp  = lv.hp;
        this.player.maxMp  = lv.mp;
        this.player.attack = lv.attack;
        this.player.defense = lv.defense;
        this.player.speed  = lv.speed;
        this.player.nextExp = lv.nextExp;
        this.player.hp = this.player.maxHp;
        this.player.mp = this.player.maxMp;
        leveledUpTo = this.player.level;
      }
      levelUpMsg = `レベルアップ！ Lv.${this.player.level}`;
    }

    const msg = [
      `${this.monster.name}を倒した！`,
      `EXP +${gainedExp}   Gold +${gainedGold}`,
      levelUpMsg,
    ].filter(Boolean).join('\n');

    this.log(msg);

    this.monsterImg.setAlpha(0.3);
    this.tweens.add({
      targets: this.monsterImg,
      alpha: 0, scaleX: 0.5, scaleY: 0.5, y: this.monsterImg.y + 30,
      duration: 800,
    });

    this.time.delayedCall(1800, () => {
      this.cameras.main.fadeOut(500, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.stop();
        this.scene.wake('WorldScene', {
          player: this.player,
          skills: this.skills,
          flags:  this.flags,
          levelUp: leveledUpTo,
          bossClearEvent: this.bossClearEvent,
        });
      });
    });
  }

  showGameOver() {
    this.log(`${this.player.name}は倒れた...`);
    this.cameras.main.shake(500, 0.02);
    this.time.delayedCall(1500, () => {
      this.cameras.main.fadeOut(800, 100, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.stop();
        this.scene.wake('WorldScene', { gameOver: true });
      });
    });
  }

}
