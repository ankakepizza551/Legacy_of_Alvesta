import Phaser from 'phaser';
import { hasSaveData, loadGame, getInitialState } from '../data/SaveData.js';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'TitleScene' });
    this.menuIndex = 0;
    this.menuItems = [];
    this.canInput = false;
  }

  create() {
    const { width, height } = this.scale;

    // 背景グラデーション
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x000000, 0x000000, 0x001122, 0x001122, 1);
    bg.fillRect(0, 0, width, height);

    // 星を散りばめる
    for (let i = 0; i < 80; i++) {
      const sx = Phaser.Math.Between(0, width);
      const sy = Phaser.Math.Between(0, height * 0.7);
      const star = this.add.circle(sx, sy, Phaser.Math.Between(1, 2), 0xffffff, Phaser.Math.FloatBetween(0.4, 1));
      this.tweens.add({
        targets: star,
        alpha: 0.1,
        duration: Phaser.Math.Between(1000, 3000),
        yoyo: true,
        repeat: -1,
        delay: Phaser.Math.Between(0, 2000),
      });
    }

    // タイトルロゴ
    const titleText = this.add.text(width / 2, height * 0.25, 'RELIC HUNTERS', {
      fontSize: '48px',
      color: '#44ffff',
      stroke: '#003344',
      strokeThickness: 8,
      shadow: { offsetX: 4, offsetY: 4, color: '#004488', blur: 12, fill: true },
    }).setOrigin(0.5);

    this.tweens.add({
      targets: titleText,
      scaleX: 1.04,
      scaleY: 1.04,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // サブタイトル
    this.add.text(width / 2, height * 0.42, '〜 廃墟に眠る機械文明の秘密 〜', {
      fontSize: '18px',
      color: '#88bbcc',
      stroke: '#001122',
      strokeThickness: 4,
    }).setOrigin(0.5);

    // メニュー項目
    const options = hasSaveData()
      ? ['はじめから', 'つづきから', '操作説明']
      : ['はじめから', '操作説明'];

    this.menuItems = [];
    const startY = height * 0.58;

    options.forEach((label, i) => {
      const t = this.add.text(width / 2, startY + i * 44, label, {
        fontSize: '24px',
        color: '#ffffff',
        stroke: '#000',
        strokeThickness: 4,
      }).setOrigin(0.5);
      this.menuItems.push(t);
    });

    // カーソル
    this.cursor = this.add.text(0, 0, '▶', {
      fontSize: '22px',
      color: '#44ffff',
    });

    this.updateCursor();

    // キーボード
    this.keys = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.UP,
      down: Phaser.Input.Keyboard.KeyCodes.DOWN,
      enter: Phaser.Input.Keyboard.KeyCodes.ENTER,
      z: Phaser.Input.Keyboard.KeyCodes.Z,
    });

    // バージョン表記
    this.add.text(width - 8, height - 8, 'v1.0.0', {
      fontSize: '12px', color: '#445566',
    }).setOrigin(1, 1);

    // 入力有効化を少し遅らせる
    this.time.delayedCall(600, () => { this.canInput = true; });
  }

  updateCursor() {
    if (this.menuItems.length === 0) return;
    const target = this.menuItems[this.menuIndex];
    this.cursor.setPosition(target.x - target.width / 2 - 28, target.y);
  }

  update() {
    if (!this.canInput) return;

    if (Phaser.Input.Keyboard.JustDown(this.keys.up)) {
      this.menuIndex = (this.menuIndex - 1 + this.menuItems.length) % this.menuItems.length;
      this.updateCursor();
      this.sound.play && this.playCursorSound();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.down)) {
      this.menuIndex = (this.menuIndex + 1) % this.menuItems.length;
      this.updateCursor();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.enter) || Phaser.Input.Keyboard.JustDown(this.keys.z)) {
      this.selectMenu();
    }
  }

  selectMenu() {
    this.canInput = false;
    const options = hasSaveData()
      ? ['new', 'continue', 'help']
      : ['new', 'help'];
    const choice = options[this.menuIndex];

    if (choice === 'new') {
      this.startNewGame();
    } else if (choice === 'continue') {
      this.continueGame();
    } else if (choice === 'help') {
      this.showHelp();
    }
  }

  startNewGame() {
    const state = getInitialState();
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('PrologueScene', state);
    });
  }

  continueGame() {
    const data = loadGame();
    if (!data) return;
    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('WorldScene', data);
    });
  }

  showHelp() {
    const { width, height } = this.scale;
    const panel = this.add.graphics();
    panel.fillStyle(0x000033, 0.95);
    panel.fillRoundedRect(60, 40, width - 120, height - 80, 12);
    panel.lineStyle(2, 0x4488ff, 1);
    panel.strokeRoundedRect(60, 40, width - 120, height - 80, 12);

    const helpText = [
      '【操作方法】',
      '',
      '移動：矢印キー / WASD',
      '決定・話す：Z / Enter',
      'メニュー：X / Escape',
      '',
      '【バトル操作】',
      '',
      '↑↓ でコマンド選択',
      'Z / Enter で決定',
      '',
      '【コマンド】',
      '攻撃 / スキル / アイテム / 逃げる',
      '',
      '（Zキーで閉じる）',
    ].join('\n');

    this.add.text(width / 2, height / 2, helpText, {
      fontSize: '16px',
      color: '#ddeeff',
      lineSpacing: 8,
      align: 'center',
    }).setOrigin(0.5).setDepth(10);

    const closeKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
    closeKey.once('down', () => {
      panel.destroy();
      this.children.list.filter(c => c.depth === 10).forEach(c => c.destroy());
      this.canInput = true;
    });
  }
}
