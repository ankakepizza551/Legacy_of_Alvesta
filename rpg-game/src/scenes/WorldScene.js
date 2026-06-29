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
import { STORY_DIALOGUES, BOSS_EVENTS, INITIAL_FLAGS } from '../data/StoryData.js';

const WALKABLE = new Set([0, 3, 5, 6]);

export class WorldScene extends Phaser.Scene {
  constructor() {
    super({ key: 'WorldScene' });
    this.moveTimer = 0;
    this.moveDelay = 180;
    this.facingDir = 'down';
    this.eventLock = false;
  }

  init(data) {
    this.player = data.player;
    this.skills  = data.skills || [];
    this.flags   = data.flags  || { ...INITIAL_FLAGS };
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
    this.setupChapterHud();
    this.events.on('resume', this.onSceneResume, this);
    this.cameras.main.fadeIn(500);
    this.checkSkillLearn(false);
    if (!this.flags.intro_seen) {
      this.time.delayedCall(800, () => this.triggerIntroEvent());
    }
  }

  buildMap() {
    MAP_DATA.forEach((row, ry) => {
      row.forEach((tileId, cx) => {
        const x = cx * TILE_SIZE + TILE_SIZE / 2;
        const y = ry * TILE_SIZE + TILE_SIZE / 2;
        this.add.image(x, y, 'tile_' + tileId);
      });
    });
  }

  spawnPlayer() {
    const px = this.player.x * TILE_SIZE + TILE_SIZE / 2;
    const py = this.player.y * TILE_SIZE + TILE_SIZE / 2;
    this.playerSprite = this.add.image(px, py, 'player_down').setDepth(5);
    this.playerShadow = this.add.ellipse(px, py + 12, 20, 8, 0x000000, 0.3).setDepth(4);
  }

  spawnNpcs() {
    this.npcs = [];
    NPC_DATA.forEach(npcDef => {
      const x = npcDef.x * TILE_SIZE + TILE_SIZE / 2;
      const y = npcDef.y * TILE_SIZE + TILE_SIZE / 2;
      const sprite = this.add.image(x, y, npcDef.sprite).setDepth(5);
      const label  = this.add.text(x, y - TILE_SIZE / 2 - 4, npcDef.name, {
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
    this.hudBg    = this.add.graphics().setScrollFactor(0).setDepth(20);
    this.hudHpBar = this.add.graphics().setScrollFactor(0).setDepth(21);
    this.hudMpBar = this.add.graphics().setScrollFactor(0).setDepth(21);
    this.hudText  = this.add.text(8, 8, '', {
      fontSize: '13px', color: '#ffffff',
      stroke: '#000', strokeThickness: 3,
    }).setScrollFactor(0).setDepth(22);
    this.updateHud();
  }

  setupChapterHud() {
    this.chapterText = this.add.text(this.scale.width - 8, 8, '', {
      fontSize: '11px', color: '#8899aa',
      stroke: '#000', strokeThickness: 2,
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(22);
    this.updateChapterHud();
  }

  updateChapterHud() {
    const titles = ['', '第一章：旅立ちの朝', '第二章：試練の森', '第三章：冥王の城塞', '終章：竜王との決戦'];
    this.chapterText.setText(titles[this.getCurrentChapter()] || '');
  }

  getCurrentChapter() {
    if (!this.flags.ch1_village_complete) return 1;
    if (!this.flags.ch2_forest_boss_defeated) return 2;
    if (!this.flags.ch3_darkross_defeated) return 3;
    return 4;
  }

  updateHud() {
    const p = this.player;
    this.hudBg.clear();
    this.hudBg.fillStyle(0x000000, 0.6);
    this.hudBg.fillRoundedRect(4, 4, 190, 56, 6);
    this.hudHpBar.clear();
    this.hudHpBar.fillStyle(0x444444, 1);
    this.hudHpBar.fillRect(58, 14, 124, 10);
    this.hudHpBar.fillStyle(p.hp / p.maxHp > 0.3 ? 0x22cc44 : 0xee2222, 1);
    this.hudHpBar.fillRect(58, 14, 124 * Math.max(0, p.hp / p.maxHp), 10);
    this.hudMpBar.clear();
    this.hudMpBar.fillStyle(0x444444, 1);
    this.hudMpBar.fillRect(58, 32, 124, 10);
    this.hudMpBar.fillStyle(0x2266ff, 1);
    this.hudMpBar.fillRect(58, 32, 124 * Math.max(0, p.mp / p.maxMp), 10);
    this.hudText.setText('Lv.' + p.level + ' ' + p.name + '\nHP ' + p.hp + '/' + p.maxHp + '  MP ' + p.mp + '/' + p.maxMp + '\nEXP ' + p.exp + '/' + p.nextExp + '  G ' + p.gold);
  }

  onSceneResume(sys, data) {
    if (!data) return;
    if (data.gameOver) {
      this.scene.start('GameOverScene', { player: this.player });
      return;
    }
    this.player = data.player;
    this.skills  = data.skills;
    if (data.flags) this.flags = data.flags;
    this.updateHud();
    this.updateChapterHud();
    if (data.levelUp) this.showLevelUpEffect(data.levelUp);
    this.checkSkillLearn(true);
    if (data.bossClearEvent) {
      this.time.delayedCall(400, () => this.playBossPostDialogue(data.bossClearEvent));
    }
    if (this.flags.end_game_clear) {
      this.time.delayedCall(1000, () => {
        this.scene.start('EndingScene', { playerName: this.player.name });
      });
    }
  }

  checkSkillLearn(notify) {
    const lv = this.player.level;
    if (SKILL_LEARN[lv] && !this.skills.includes(SKILL_LEARN[lv])) {
      this.skills.push(SKILL_LEARN[lv]);
      if (notify) {
        const sk = SKILLS[SKILL_LEARN[lv]];
        this.showNotification('新スキル習得！「' + sk.name + '」');
      }
    }
  }

  triggerIntroEvent() {
    if (this.eventLock) return;
    this.eventLock = true;
    this.flags.intro_seen = true;
    this.cameras.main.flash(600, 200, 200, 255);
    this.time.delayedCall(700, () => {
      this.showCutscene([
        '（ハンターズギルド、ヴァルドス支部——）',
        '今日、ついにハンターライセンスの審査結果が届く。',
        '父親の後を継ぐため、ずっと夢見てきた瞬間だ。',
        '父は10年前、遺跡調査中に行方不明になった。',
        'IRBはその後すぐに捜索を打ち切った。',
        '（……絶対に、真実を見つけてやる）',
        'まず、ギルドに向かおう。',
      ], () => {
        this.eventLock = false;
      });
    });
  }

  showCutscene(lines, onComplete) {
    const w = this.scale.width, h = this.scale.height;
    const bx = 20, by = h - 120, bw = w - 40, bh = 100;

    const bg = this.add.graphics().setScrollFactor(0).setDepth(60);
    bg.fillStyle(0x000022, 0.95);
    bg.fillRoundedRect(bx, by, bw, bh, 10);
    bg.lineStyle(2, 0x4466aa, 1);
    bg.strokeRoundedRect(bx, by, bw, bh, 10);

    const txt = this.add.text(bx + 16, by + 14, '', {
      fontSize: '14px', color: '#ddeeff',
      stroke: '#000', strokeThickness: 3,
      wordWrap: { width: bw - 32 },
      lineSpacing: 4,
    }).setScrollFactor(0).setDepth(61);

    const nextIcon = this.add.text(bx + bw - 20, by + bh - 18, '▼', {
      fontSize: '13px', color: '#6688cc',
    }).setScrollFactor(0).setDepth(61).setAlpha(0);
    this.tweens.add({ targets: nextIcon, alpha: 1, duration: 600, yoyo: true, repeat: -1 });

    let lineIdx = 0, isTyping = false, canNext = false, typingTimer = null;

    const showNext = () => {
      if (lineIdx >= lines.length) {
        bg.destroy(); txt.destroy(); nextIcon.destroy();
        zKey.removeAllListeners();
        enterKey.removeAllListeners();
        if (onComplete) onComplete();
        return;
      }
      isTyping = true; canNext = false;
      const full = lines[lineIdx];
      let ci = 0; txt.setText('');
      if (typingTimer) typingTimer.remove();
      typingTimer = this.time.addEvent({
        delay: 40, repeat: full.length - 1,
        callback: () => {
          txt.setText(txt.text + full[ci++]);
          if (ci >= full.length) { isTyping = false; canNext = true; }
        },
      });
    };

    const zKey     = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
    const enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

    const handler = () => {
      if (!canNext && !isTyping) return;
      if (isTyping) {
        if (typingTimer) typingTimer.remove();
        txt.setText(lines[lineIdx]);
        isTyping = false; canNext = true;
        return;
      }
      lineIdx++;
      showNext();
    };

    zKey.on('down', handler);
    enterKey.on('down', handler);
    showNext();
  }

  playBossPostDialogue(bossEventKey) {
    const bossEvent = BOSS_EVENTS[bossEventKey];
    if (!bossEvent) return;
    this.showCutscene(bossEvent.postDialogue, () => {
      if (bossEvent.flagSet)   this.flags[bossEvent.flagSet]   = true;
      if (bossEvent.flagSet2)  this.flags[bossEvent.flagSet2]  = true;
      if (bossEvent.afterFlag) this.flags[bossEvent.afterFlag] = true;
      this.updateChapterHud();
      if (bossEventKey === 'dungeon_boss') {
        this.flags.end_game_clear = true;
        this.time.delayedCall(1000, () => {
          this.scene.start('EndingScene', { playerName: this.player.name });
        });
      }
      this.eventLock = false;
    });
  }

  update(time, delta) {
    if (this.scene.isActive('BattleScene') ||
        this.scene.isActive('DialogScene') ||
        this.scene.isActive('MenuScene') ||
        this.eventLock) return;

    this.moveTimer -= delta;
    let dx = 0, dy = 0;
    const { keys } = this;

    if      (keys.left.isDown  || keys.a.isDown)  { dx = -1; this.facingDir = 'left'; }
    else if (keys.right.isDown || keys.d.isDown)   { dx =  1; this.facingDir = 'right'; }
    else if (keys.up.isDown    || keys.w.isDown)   { dy = -1; this.facingDir = 'up'; }
    else if (keys.down.isDown  || keys.s.isDown)   { dy =  1; this.facingDir = 'down'; }

    this.playerSprite.setTexture('player_' + this.facingDir);

    if ((dx !== 0 || dy !== 0) && this.moveTimer <= 0) {
      this.tryMove(dx, dy);
    }
    if (Phaser.Input.Keyboard.JustDown(keys.z) || Phaser.Input.Keyboard.JustDown(keys.enter)) {
      this.tryInteract();
    }
    if (Phaser.Input.Keyboard.JustDown(keys.x) || Phaser.Input.Keyboard.JustDown(keys.esc)) {
      this.openMenu();
    }
  }

  tryMove(dx, dy) {
    const nx = this.player.x + dx;
    const ny = this.player.y + dy;
    if (ny < 0 || ny >= MAP_DATA.length || nx < 0 || nx >= MAP_DATA[0].length) return;
    if (!WALKABLE.has(MAP_DATA[ny][nx])) return;
    if (this.npcs.some(npc => npc.x === nx && npc.y === ny)) return;

    this.player.x = nx;
    this.player.y = ny;
    this.moveTimer = this.moveDelay;

    const px = nx * TILE_SIZE + TILE_SIZE / 2;
    const py = ny * TILE_SIZE + TILE_SIZE / 2;
    this.tweens.add({
      targets: [this.playerSprite, this.playerShadow],
      x: px, y: [py, py + 12],
      duration: 160, ease: 'Linear',
    });

    this.checkEncounter(MAP_DATA[ny][nx]);

    if (MAP_DATA[ny][nx] === 6 && !this.flags.ch3_darkross_defeated && this.flags.ch3_dungeon_entered) {
      if (this.player.x === 9 && this.player.y === 11) {
        this.startBossEvent('dungeon_boss');
      }
    }
  }

  checkEncounter(tileId) {
    const zone = ENCOUNTER_ZONES[tileId];
    if (!zone || this.eventLock) return;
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
        player: this.player, skills: this.skills, flags: this.flags, monster, area,
      });
    });
  }

  startBossEvent(bossEventKey) {
    const bossEvent = BOSS_EVENTS[bossEventKey];
    if (!bossEvent || this.eventLock) return;
    this.eventLock = true;
    this.showCutscene(bossEvent.preDialogue, () => {
      const baseMonster = { ...MONSTERS[bossEvent.monsterId] };
      if (bossEvent.overrideName) baseMonster.name = bossEvent.overrideName;
      const monster = { ...baseMonster, hp: baseMonster.maxHp };
      this.cameras.main.flash(400, 200, 0, 200);
      this.time.delayedCall(500, () => {
        this.scene.sleep();
        this.scene.launch('BattleScene', {
          player: this.player, skills: this.skills, flags: this.flags,
          monster, area: 'dungeon', bossClearEvent: bossEventKey,
        });
      });
    });
  }

  tryInteract() {
    if (this.eventLock) return;
    const offsets = { down: [0,1], up: [0,-1], left: [-1,0], right: [1,0] };
    const [dx, dy] = offsets[this.facingDir];
    const tx = this.player.x + dx, ty = this.player.y + dy;
    const npc = this.npcs.find(n => n.x === tx && n.y === ty);
    if (!npc) return;

    const dialogueGen = STORY_DIALOGUES[npc.dialogue];
    const dialogueData = dialogueGen ? dialogueGen(this.flags) : null;
    if (!dialogueData) return;

    if (dialogueData.flag) this.flags[dialogueData.flag] = true;
    const isInn = dialogueData.isInn || npc.isInn || false;

    this.eventLock = true;
    this.scene.launch('DialogScene', {
      npcId: npc.id, lines: dialogueData.lines,
      npcName: npc.name, isInn, player: this.player,
    });
    this.scene.sleep();

    this.scene.get('DialogScene').events.once('shutdown', (sys, result) => {
      this.scene.wake();
      this.eventLock = false;
      this.updateChapterHud();

      if (result && result.healed) {
        this.flags.inn_rested = true;
        this.player.hp = this.player.maxHp;
        this.player.mp = this.player.maxMp;
        this.updateHud();
        this.showNotification('HP・MPが全快した！');
      }
      if (dialogueData.item) {
        this.showNotification(dialogueData.item + ' を受け取った！');
      }
      if (this.flags.ch1_crystal_received && this.flags.ch1_talked_lina) {
        this.flags.ch1_village_complete = true;
        this.updateChapterHud();
      }
      if (this.flags.ch2_forest_boss_defeated && !this.flags.ch3_dungeon_entered && npc.id === 'guardPost') {
        this.flags.ch3_dungeon_entered = true;
      }
    });
  }

  openMenu() {
    if (this.eventLock) return;
    this.scene.launch('MenuScene', { player: this.player, skills: this.skills, flags: this.flags });
    this.scene.pause();
    this.scene.get('MenuScene').events.once('shutdown', (sys, data) => {
      this.scene.resume();
      if (data && data.saved) {
        saveGame(this.player, this.skills, this.flags);
        this.showNotification('セーブしました！');
      }
    });
  }

  showLevelUpEffect(newLevel) {
    const { width, height } = this.scale;
    const t = this.add.text(width / 2, height / 2, 'LEVEL UP!\nLv.' + newLevel, {
      fontSize: '32px', color: '#ffd700',
      stroke: '#000', strokeThickness: 5, align: 'center',
    }).setOrigin(0.5).setScrollFactor(0).setDepth(30);
    this.tweens.add({
      targets: t, y: height / 2 - 60, alpha: 0, duration: 2000, ease: 'Power2',
      onComplete: () => t.destroy(),
    });
  }

  showNotification(msg) {
    const { width } = this.scale;
    const t = this.add.text(width / 2, 80, msg, {
      fontSize: '15px', color: '#ffffff',
      stroke: '#000', strokeThickness: 4,
      backgroundColor: '#000000bb',
      padding: { x: 8, y: 4 },
    }).setOrigin(0.5).setScrollFactor(0).setDepth(30);
    this.tweens.add({
      targets: t, alpha: 0, duration: 2500, delay: 1200,
      onComplete: () => t.destroy(),
    });
  }
}
