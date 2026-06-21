import Phaser from 'phaser';
import {
  TILE_SIZE, MAP_DATA, NPC_DATA, ENCOUNTER_ZONES,
  MONSTERS, ENCOUNTER_TABLE, SKILL_LEARN, SKILLS,
} from '../data/GameData.js';
import { saveGame } from '../data/SaveData.js';
import {
  generateTileTextures, generatePlayerTextures,
  generateNpcTextures, generateMonsterTextures,
} from '../systems/Graphics.js';

const WALKABLE = new Set([0, 3, 5, 6]); // 歩けるタイル番号

export class WorldScene extends Phaser.Scene {
  constructor() {
    super({ key: 'WorldScene' });
    this.moveTimer = 0;
    this.moveDelay = 180;
    this.stepCount = 0;
    this.isMoving = false;
    this.facingDir = 'down';
  }

  init(data) {
    this.player = data.player;
    this.skills = data.skills || [];
    this.gameOver = false;
  }

  create() {
    generateTileTextures(this);
    generatePlayerTextures(this);
    generateNpcTextures(this);
    generateMonsterTextures(this, MONSTERS);

    this.buildMap();
    this.spawnPlayer();
    this.spawnNpcs();
    this.setupCamera();
    this.setupInput();
    this.setupHud();

    // バトルから戻ったとき／ゲームオーバー判定
    this.events.on('resume', this.onSceneResume, this);

    this.cameras.main.fadeIn(500);

    // スキル習得チェック
    this.checkSkillLearn(false);
  }

  buildMap() {
    this.tileSprites = [];
    MAP_DATA.forEach((row, ry) => {
      this.tileSprites[ry] = [];
      row.forEach((tileId, cx) => {
        const x = cx * TILE_SIZE + TILE_SIZE / 2;
        const y = ry * TILE_SIZE + TILE_SIZE / 2;
        const img = this.add.image(x, y, `tile_${tileId}`);
        this.tileSprites[ry][cx] = img;
      });
    });
  }

  spawnPlayer() {
    const px = this.player.x * TILE_SIZE + TILE_SIZE / 2;
    const py = this.player.y * TILE_SIZE + TILE_SIZE / 2;
    this.playerSprite = this.add.image(px, py, 'player_down').setDepth(5);

    // 影
    this.playerShadow = this.add.ellipse(px, py + 12, 20, 8, 0x000000, 0.3).setDepth(4);
  }

  spawnNpcs() {
    this.npcs = [];
    NPC_DATA.forEach(npcDef => {
      const x = npcDef.x * TILE_SIZE + TILE_SIZE / 2;
      const y = npcDef.y * TILE_SIZE + TILE_SIZE / 2;
      const sprite = this.add.image(x, y, npcDef.sprite).setDepth(5);

      // 名前タグ
      const label = this.add.text(x, y - TILE_SIZE / 2 - 4, npcDef.name, {
        fontSize: '10px', color: '#ffffff',
        stroke: '#000', strokeThickness: 3,
        backgroundColor: '#00000066',
        padding: { x: 2, y: 1 },
      }).setOrigin(0.5, 1).setDepth(6);

      this.npcs.push({ ...npcDef, sprite, label });
    });
  }

  setupCamera() {
    const mapW = MAP_DATA[0].length * TILE_SIZE;
    const mapH = MAP_DATA.length * TILE_SIZE;
    this.cameras.main.setBounds(0, 0, mapW, mapH);
    this.cameras.main.startFollow(this.playerSprite, true, 0.15, 0.15);
  }

  setupInput() {
    this.keys = this.input.keyboard.addKeys({
      up:    Phaser.Input.Keyboard.KeyCodes.UP,
      down:  Phaser.Input.Keyboard.KeyCodes.DOWN,
      left:  Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      w: Phaser.Input.Keyboard.KeyCodes.W,
      s: Phaser.Input.Keyboard.KeyCodes.S,
      a: Phaser.Input.Keyboard.KeyCodes.A,
      d: Phaser.Input.Keyboard.KeyCodes.D,
      z:     Phaser.Input.Keyboard.KeyCodes.Z,
      enter: Phaser.Input.Keyboard.KeyCodes.ENTER,
      x:     Phaser.Input.Keyboard.KeyCodes.X,
      esc:   Phaser.Input.Keyboard.KeyCodes.ESC,
    });
  }

  setupHud() {
    // HPバー背景
    this.hudBg = this.add.graphics().setScrollFactor(0).setDepth(20);
    this.hudHpBar = this.add.graphics().setScrollFactor(0).setDepth(21);
    this.hudMpBar = this.add.graphics().setScrollFactor(0).setDepth(21);
    this.hudText = this.add.text(8, 8, '', {
      fontSize: '13px', color: '#ffffff',
      stroke: '#000', strokeThickness: 3,
    }).setScrollFactor(0).setDepth(22);

    this.updateHud();
  }

  updateHud() {
    const p = this.player;
    this.hudBg.clear();
    this.hudBg.fillStyle(0x000000, 0.6);
    this.hudBg.fillRoundedRect(4, 4, 180, 56, 6);

    // HPバー
    this.hudHpBar.clear();
    this.hudHpBar.fillStyle(0x444444, 1);
    this.hudHpBar.fillRect(52, 14, 120, 10);
    this.hudHpBar.fillStyle(0x22cc44, 1);
    const hpRatio = Math.max(0, p.hp / p.maxHp);
    this.hudHpBar.fillRect(52, 14, 120 * hpRatio, 10);

    // MPバー
    this.hudMpBar.clear();
    this.hudMpBar.fillStyle(0x444444, 1);
    this.hudMpBar.fillRect(52, 32, 120, 10);
    this.hudMpBar.fillStyle(0x2266ff, 1);
    const mpRatio = Math.max(0, p.mp / p.maxMp);
    this.hudMpBar.fillRect(52, 32, 120 * mpRatio, 10);

    this.hudText.setText(
      `Lv.${p.level} ${p.name}\nHP ${p.hp}/${p.maxHp}  MP ${p.mp}/${p.maxMp}\nEXP ${p.exp}/${p.nextExp}  G ${p.gold}`
    );
  }

  onSceneResume(sys, data) {
    if (!data) return;
    if (data.gameOver) {
      this.scene.start('GameOverScene');
      return;
    }
    this.player = data.player;
    this.skills = data.skills;
    this.updateHud();

    // レベルアップ演出
    if (data.levelUp) {
      this.showLevelUpEffect(data.levelUp);
    }
    // スキル習得
    this.checkSkillLearn(true);
  }

  checkSkillLearn(notify) {
    const lv = this.player.level;
    if (SKILL_LEARN[lv] && !this.skills.includes(SKILL_LEARN[lv])) {
      this.skills.push(SKILL_LEARN[lv]);
      if (notify) {
        const sk = SKILLS[SKILL_LEARN[lv]];
        this.showNotification(`✨ 新スキル習得！「${sk.name}」`);
      }
    }
  }

  showLevelUpEffect(newLevel) {
    const { width, height } = this.scale;
    const t = this.add.text(width / 2, height / 2, `LEVEL UP!\nLv.${newLevel}`, {
      fontSize: '32px', color: '#ffd700',
      stroke: '#000', strokeThickness: 5,
      align: 'center',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(30);

    this.tweens.add({
      targets: t,
      y: height / 2 - 60,
      alpha: 0,
      duration: 2000,
      ease: 'Power2',
      onComplete: () => t.destroy(),
    });
  }

  showNotification(msg) {
    const { width } = this.scale;
    const t = this.add.text(width / 2, 80, msg, {
      fontSize: '16px', color: '#ffffff',
      stroke: '#000', strokeThickness: 4,
      backgroundColor: '#000000aa',
      padding: { x: 8, y: 4 },
    }).setOrigin(0.5).setScrollFactor(0).setDepth(30);

    this.tweens.add({
      targets: t,
      alpha: 0,
      duration: 2500,
      delay: 1000,
      onComplete: () => t.destroy(),
    });
  }

  update(time, delta) {
    if (this.scene.isActive('BattleScene') ||
        this.scene.isActive('DialogScene') ||
        this.scene.isActive('MenuScene')) return;

    this.moveTimer -= delta;

    let dx = 0, dy = 0;
    const { keys } = this;

    if (keys.left.isDown || keys.a.isDown)  { dx = -1; this.facingDir = 'left'; }
    else if (keys.right.isDown || keys.d.isDown) { dx =  1; this.facingDir = 'right'; }
    else if (keys.up.isDown || keys.w.isDown)   { dy = -1; this.facingDir = 'up'; }
    else if (keys.down.isDown || keys.s.isDown)  { dy =  1; this.facingDir = 'down'; }

    this.playerSprite.setTexture(`player_${this.facingDir}`);

    if ((dx !== 0 || dy !== 0) && this.moveTimer <= 0) {
      this.tryMove(dx, dy);
    }

    // Zキーでアクション（NPCに話しかける）
    if (Phaser.Input.Keyboard.JustDown(keys.z) || Phaser.Input.Keyboard.JustDown(keys.enter)) {
      this.tryInteract();
    }

    // Xキーでメニュー
    if (Phaser.Input.Keyboard.JustDown(keys.x) || Phaser.Input.Keyboard.JustDown(keys.esc)) {
      this.openMenu();
    }
  }

  tryMove(dx, dy) {
    const nx = this.player.x + dx;
    const ny = this.player.y + dy;

    if (ny < 0 || ny >= MAP_DATA.length || nx < 0 || nx >= MAP_DATA[0].length) return;
    if (!WALKABLE.has(MAP_DATA[ny][nx])) return;

    // NPC衝突チェック
    if (this.npcs.some(npc => npc.x === nx && npc.y === ny)) return;

    this.player.x = nx;
    this.player.y = ny;
    this.moveTimer = this.moveDelay;

    const px = nx * TILE_SIZE + TILE_SIZE / 2;
    const py = ny * TILE_SIZE + TILE_SIZE / 2;
    this.tweens.add({
      targets: [this.playerSprite, this.playerShadow],
      x: px,
      y: [py, py + 12],
      duration: 160,
      ease: 'Linear',
    });

    this.stepCount++;
    this.checkEncounter(MAP_DATA[ny][nx]);
  }

  checkEncounter(tileId) {
    const zone = ENCOUNTER_ZONES[tileId];
    if (!zone) return;
    if (Math.random() < zone.rate) {
      this.startBattle(zone.area);
    }
  }

  startBattle(area) {
    const table = ENCOUNTER_TABLE[area] || ENCOUNTER_TABLE.field;
    const monsterId = table[Math.floor(Math.random() * table.length)];
    const baseMonster = MONSTERS[monsterId];
    const monster = { ...baseMonster, hp: baseMonster.maxHp };

    this.cameras.main.flash(200, 255, 255, 255);
    this.time.delayedCall(250, () => {
      this.scene.sleep();
      this.scene.launch('BattleScene', {
        player: this.player,
        skills: this.skills,
        monster,
        area,
      });
    });
  }

  tryInteract() {
    const dirs = {
      down:  [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0],
    };
    const [dx, dy] = dirs[this.facingDir];
    const tx = this.player.x + dx;
    const ty = this.player.y + dy;

    const npc = this.npcs.find(n => n.x === tx && n.y === ty);
    if (npc) {
      this.scene.launch('DialogScene', {
        npcId: npc.id,
        dialogue: npc.dialogue,
        npcName: npc.name,
        isInn: npc.isInn,
        player: this.player,
      });
      this.scene.sleep();
      this.scene.get('DialogScene').events.once('shutdown', (sys, data) => {
        this.scene.wake();
        if (data && data.healed) {
          this.player.hp = this.player.maxHp;
          this.player.mp = this.player.maxMp;
          this.updateHud();
          this.showNotification('HP・MPが全快した！');
        }
      });
    }
  }

  openMenu() {
    this.scene.launch('MenuScene', {
      player: this.player,
      skills: this.skills,
    });
    this.scene.pause();
    this.scene.get('MenuScene').events.once('shutdown', (sys, data) => {
      this.scene.resume();
      if (data && data.saved) {
        saveGame(this.player, this.skills);
        this.showNotification('セーブしました！');
      }
    });
  }
}
