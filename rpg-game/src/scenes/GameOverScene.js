import Phaser from 'phaser';
import { hasSaveData, loadGame, getInitialState } from '../data/SaveData.js';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameOverScene' });
    this.menuIdx = 0;
    this.canInput = false;
  }

  create() {
    const { width, height } = this.scale;

    const bg = this.add.graphics();
    bg.fillStyle(0x110000, 1);
    bg.fillRect(0, 0, width, height);

    // パーティクル的なエフェクト
    for (let i = 0; i < 30; i++) {
      const emb = this.add.circle(
        Phaser.Math.Between(0, width),
        Phaser.Math.Between(0, height),
        Phaser.Math.Between(1, 4),
        0x880000, Phaser.Math.FloatBetween(0.2, 0.6),
      );
      this.tweens.add({
        targets: emb,
        alpha: 0,
        y: emb.y - Phaser.Math.Between(20, 80),
        duration: Phaser.Math.Between(2000, 5000),
        repeat: -1,
        delay: Phaser.Math.Between(0, 3000),
      });
    }

    const title = this.add.text(width / 2, height * 0.3, 'GAME OVER', {
      fontSize: '56px', color: '#cc2200',
      stroke: '#440000', strokeThickness: 8,
      shadow: { offsetX: 4, offsetY: 4, color: '#000', blur: 12, fill: true },
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: title,
      alpha: 1,
      duration: 1500,
      ease: 'Power2',
    });

    const options = hasSaveData()
      ? ['つづきから再開', 'はじめから', 'タイトルへ']
      : ['はじめから', 'タイトルへ'];

    this.menuItems = options.map((label, i) => {
      return this.add.text(width / 2, height * 0.55 + i * 44, label, {
        fontSize: '22px', color: '#ffffff',
        stroke: '#000', strokeThickness: 4,
      }).setOrigin(0.5).setAlpha(0);
    });

    this.cursor = this.add.text(0, 0, '▶', {
      fontSize: '20px', color: '#ff4422',
    }).setAlpha(0);

    this.time.delayedCall(1800, () => {
      this.menuItems.forEach(item => {
        this.tweens.add({ targets: item, alpha: 1, duration: 600 });
      });
      this.tweens.add({ targets: this.cursor, alpha: 1, duration: 600 });
      this.updateCursor();
      this.canInput = true;
    });

    this.keys = this.input.keyboard.addKeys({
      up:    Phaser.Input.Keyboard.KeyCodes.UP,
      down:  Phaser.Input.Keyboard.KeyCodes.DOWN,
      z:     Phaser.Input.Keyboard.KeyCodes.Z,
      enter: Phaser.Input.Keyboard.KeyCodes.ENTER,
    });
  }

  updateCursor() {
    if (!this.menuItems || this.menuItems.length === 0) return;
    const t = this.menuItems[this.menuIdx];
    this.cursor.setPosition(t.x - t.width / 2 - 28, t.y);
  }

  update() {
    if (!this.canInput) return;

    if (Phaser.Input.Keyboard.JustDown(this.keys.up)) {
      this.menuIdx = (this.menuIdx - 1 + this.menuItems.length) % this.menuItems.length;
      this.updateCursor();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.down)) {
      this.menuIdx = (this.menuIdx + 1) % this.menuItems.length;
      this.updateCursor();
    }
    if (Phaser.Input.Keyboard.JustDown(this.keys.z) || Phaser.Input.Keyboard.JustDown(this.keys.enter)) {
      this.selectOption();
    }
  }

  selectOption() {
    this.canInput = false;
    const options = hasSaveData()
      ? ['continue', 'new', 'title']
      : ['new', 'title'];
    const choice = options[this.menuIdx];

    this.cameras.main.fadeOut(500, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      if (choice === 'continue') {
        const data = loadGame();
        this.scene.start('WorldScene', data);
      } else if (choice === 'new') {
        this.scene.start('WorldScene', getInitialState());
      } else {
        this.scene.start('TitleScene');
      }
    });
  }
}
