import Phaser from 'phaser';
import { SKILLS } from '../data/GameData.js';
import { saveGame } from '../data/SaveData.js';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
    this.menuIdx = 0;
    this.tab = 'status'; // status | skills | save
  }

  init(data) {
    this.player = data.player;
    this.skills = data.skills || [];
  }

  create() {
    const { width, height } = this.scale;

    // オーバーレイ
    this.add.rectangle(0, 0, width, height, 0x000000, 0.6).setOrigin(0).setDepth(50);

    // パネル
    this.panelBg = this.add.graphics().setDepth(51);
    this.panelBg.fillStyle(0x000033, 0.98);
    this.panelBg.fillRoundedRect(30, 20, width - 60, height - 40, 12);
    this.panelBg.lineStyle(2, 0x4488ff, 1);
    this.panelBg.strokeRoundedRect(30, 20, width - 60, height - 40, 12);

    // タイトル
    this.add.text(width / 2, 36, 'メニュー', {
      fontSize: '20px', color: '#88ccff', stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(52);

    // タブボタン
    this.tabs = ['ステータス', 'スキル', 'セーブ'];
    this.tabTexts = this.tabs.map((label, i) => {
      return this.add.text(100 + i * 160, 64, label, {
        fontSize: '14px', color: '#aaaaaa', stroke: '#000', strokeThickness: 3,
        backgroundColor: '#00002288',
        padding: { x: 8, y: 4 },
      }).setOrigin(0.5).setDepth(52).setInteractive();
    });

    // コンテンツエリア
    this.contentGroup = this.add.group();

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

    this.showTab('status');
    this.cameras.main.fadeIn(200);
  }

  showTab(tab) {
    this.tab = tab;
    this.contentGroup.clear(true, true);

    this.tabTexts.forEach((t, i) => {
      const labels = ['status', 'skills', 'save'];
      t.setColor(labels[i] === tab ? '#ffd700' : '#aaaaaa');
    });

    if (tab === 'status') this.showStatus();
    else if (tab === 'skills') this.showSkills();
    else if (tab === 'save') this.showSave();
  }

  showStatus() {
    const p = this.player;
    const { width } = this.scale;
    const lines = [
      `名前：${p.name}`,
      `レベル：${p.level}`,
      `HP：${p.hp} / ${p.maxHp}`,
      `MP：${p.mp} / ${p.maxMp}`,
      `攻撃力：${p.attack}`,
      `防御力：${p.defense}`,
      `素早さ：${p.speed}`,
      `経験値：${p.exp} / ${p.nextExp}`,
      `ゴールド：${p.gold} G`,
    ];

    const t = this.add.text(width / 2, 110, lines.join('\n'), {
      fontSize: '16px', color: '#ddeeff', stroke: '#000', strokeThickness: 3,
      lineSpacing: 10, align: 'left',
    }).setOrigin(0.5, 0).setDepth(52);
    this.contentGroup.add(t);

    // HPバー
    const bx = 60, hpY = 180, mpY = 210;
    const barW = width - 120;

    const hpBar = this.add.graphics().setDepth(52);
    hpBar.fillStyle(0x333333, 1);
    hpBar.fillRect(bx + 120, hpY, barW - 120, 12);
    hpBar.fillStyle(0x22cc44, 1);
    hpBar.fillRect(bx + 120, hpY, (barW - 120) * (p.hp / p.maxHp), 12);
    this.contentGroup.add(hpBar);

    const mpBar = this.add.graphics().setDepth(52);
    mpBar.fillStyle(0x333333, 1);
    mpBar.fillRect(bx + 120, mpY, barW - 120, 12);
    mpBar.fillStyle(0x2266ff, 1);
    mpBar.fillRect(bx + 120, mpY, (barW - 120) * (p.mp / p.maxMp), 12);
    this.contentGroup.add(mpBar);

    // 操作説明
    const hint = this.add.text(width / 2, this.scale.height - 50, '←→ : タブ切替  X/ESC : 閉じる', {
      fontSize: '12px', color: '#667788',
    }).setOrigin(0.5).setDepth(52);
    this.contentGroup.add(hint);
  }

  showSkills() {
    const { width, height } = this.scale;
    if (this.skills.length === 0) {
      const t = this.add.text(width / 2, height / 2, 'スキルがありません', {
        fontSize: '16px', color: '#aaaaaa',
      }).setOrigin(0.5).setDepth(52);
      this.contentGroup.add(t);
      return;
    }

    this.skills.forEach((sk, i) => {
      const skill = SKILLS[sk];
      const ty = 100 + i * 56;
      const bg = this.add.graphics().setDepth(51);
      bg.fillStyle(0x001144, 0.8);
      bg.fillRoundedRect(50, ty, width - 100, 48, 8);
      this.contentGroup.add(bg);

      const name = this.add.text(70, ty + 8, skill.name, {
        fontSize: '17px', color: '#88ccff', stroke: '#000', strokeThickness: 3,
      }).setDepth(52);
      const cost = this.add.text(200, ty + 8, `MP: ${skill.mpCost}`, {
        fontSize: '14px', color: '#88aaff',
      }).setDepth(52);
      const desc = this.add.text(70, ty + 28, skill.description, {
        fontSize: '13px', color: '#aabbcc',
      }).setDepth(52);
      this.contentGroup.addMultiple([name, cost, desc]);
    });
  }

  showSave() {
    const { width, height } = this.scale;
    const t = this.add.text(width / 2, height * 0.4, 'セーブしますか？', {
      fontSize: '18px', color: '#ffffff', stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5).setDepth(52);
    this.contentGroup.add(t);

    const saveBtn = this.add.text(width / 2, height * 0.55, '[ セーブする ]', {
      fontSize: '20px', color: '#ffd700', stroke: '#000', strokeThickness: 4,
      backgroundColor: '#00004488',
      padding: { x: 12, y: 8 },
    }).setOrigin(0.5).setDepth(52).setInteractive();

    saveBtn.on('pointerover', () => saveBtn.setColor('#ffffff'));
    saveBtn.on('pointerout', () => saveBtn.setColor('#ffd700'));
    saveBtn.on('pointerdown', () => this.doSave());
    this.contentGroup.add(saveBtn);
    this.saveBtn = saveBtn;

    const hint = this.add.text(width / 2, height * 0.72, 'Zキーで決定', {
      fontSize: '13px', color: '#667788',
    }).setOrigin(0.5).setDepth(52);
    this.contentGroup.add(hint);
  }

  doSave() {
    const savedAt = saveGame(this.player, this.skills);
    this.contentGroup.clear(true, true);
    const { width, height } = this.scale;
    const t = this.add.text(width / 2, height / 2, `セーブしました！\n${savedAt}`, {
      fontSize: '16px', color: '#aaffaa', stroke: '#000', strokeThickness: 3,
      align: 'center', lineSpacing: 8,
    }).setOrigin(0.5).setDepth(52);
    this.contentGroup.add(t);
    this.time.delayedCall(1500, () => this.closeMenu(true));
  }

  closeMenu(saved = false) {
    this.cameras.main.fadeOut(200, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.stop();
      this.scene.resume('WorldScene');
    });
  }

  update() {
    const { keys } = this;
    const tabKeys = ['status', 'skills', 'save'];

    if (Phaser.Input.Keyboard.JustDown(keys.left)) {
      const idx = tabKeys.indexOf(this.tab);
      this.showTab(tabKeys[(idx - 1 + 3) % 3]);
    }
    if (Phaser.Input.Keyboard.JustDown(keys.right)) {
      const idx = tabKeys.indexOf(this.tab);
      this.showTab(tabKeys[(idx + 1) % 3]);
    }
    if ((Phaser.Input.Keyboard.JustDown(keys.z) || Phaser.Input.Keyboard.JustDown(keys.enter))
        && this.tab === 'save') {
      this.doSave();
    }
    if (Phaser.Input.Keyboard.JustDown(keys.x) || Phaser.Input.Keyboard.JustDown(keys.esc)) {
      this.closeMenu();
    }
  }
}
