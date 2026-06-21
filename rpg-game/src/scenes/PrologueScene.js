import Phaser from 'phaser';
import { PROLOGUE_LINES } from '../data/StoryData.js';

export class PrologueScene extends Phaser.Scene {
  constructor() {
    super({ key: 'PrologueScene' });
    this.lineIndex = 0;
    this.isTyping = false;
    this.canAdvance = false;
    this.gameData = null;
  }

  init(data) {
    this.gameData = data;
  }

  create() {
    const { width, height } = this.scale;

    // 真っ暗な背景
    this.bg = this.add.rectangle(0, 0, width, height, 0x000000, 1).setOrigin(0);

    // 小さな光の粒子（星）
    this.stars = [];
    for (let i = 0; i < 60; i++) {
      const s = this.add.circle(
        Phaser.Math.Between(0, width),
        Phaser.Math.Between(0, height * 0.8),
        Phaser.Math.Between(1, 2),
        0xffffff,
        Phaser.Math.FloatBetween(0.1, 0.5),
      );
      this.stars.push(s);
      this.tweens.add({
        targets: s, alpha: 0.05, duration: Phaser.Math.Between(1500, 4000),
        yoyo: true, repeat: -1, delay: Phaser.Math.Between(0, 2000),
      });
    }

    // 章タイトル表示
    const chapterTitle =     this.add.text(width / 2, height * 0.3, '— PROLOGUE —', {
      fontSize: '22px', color: '#44ffff',
      stroke: '#001122', strokeThickness: 5,
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: chapterTitle, alpha: 1, duration: 1500, ease: 'Power2',
      onComplete: () => {
        this.time.delayedCall(1200, () => {
          this.tweens.add({
            targets: chapterTitle, alpha: 0, duration: 800,
            onComplete: () => {
              chapterTitle.destroy();
              this.beginStory();
            },
          });
        });
      },
    });

    // テキストボックス
    const bx = 30, by = height - 130, bw = width - 60, bh = 110;
    this.textBg = this.add.graphics().setAlpha(0);
    this.textBg.fillStyle(0x000022, 0.9);
    this.textBg.fillRoundedRect(bx, by, bw, bh, 10);
    this.textBg.lineStyle(2, 0x4466aa, 1);
    this.textBg.strokeRoundedRect(bx, by, bw, bh, 10);

    this.storyText = this.add.text(bx + 20, by + 16, '', {
      fontSize: '15px', color: '#ddeeff',
      stroke: '#000', strokeThickness: 3,
      wordWrap: { width: bw - 40 },
      lineSpacing: 6,
    }).setAlpha(0);

    this.nextIcon = this.add.text(bx + bw - 24, by + bh - 20, '▼', {
      fontSize: '14px', color: '#6688cc',
    }).setAlpha(0);
    this.tweens.add({ targets: this.nextIcon, alpha: 1, duration: 600, yoyo: true, repeat: -1 });

    // スキップ表示
    this.skipText = this.add.text(width - 14, 14, 'ESC : スキップ', {
      fontSize: '12px', color: '#444466',
    }).setOrigin(1, 0).setAlpha(0);

    this.keys = this.input.keyboard.addKeys({
      z:   Phaser.Input.Keyboard.KeyCodes.Z,
      enter: Phaser.Input.Keyboard.KeyCodes.ENTER,
      esc: Phaser.Input.Keyboard.KeyCodes.ESC,
    });
  }

  beginStory() {
    this.tweens.add({ targets: [this.textBg, this.storyText, this.skipText], alpha: 1, duration: 600 });
    this.showLine(0);
  }

  showLine(index) {
    if (index >= PROLOGUE_LINES.length) {
      this.endPrologue();
      return;
    }
    this.lineIndex = index;
    this.isTyping = true;
    this.canAdvance = false;
    const fullText = PROLOGUE_LINES[index];
    let charIdx = 0;
    this.storyText.setText('');

    if (this.typingTimer) this.typingTimer.remove();
    this.typingTimer = this.time.addEvent({
      delay: 45,
      repeat: fullText.length - 1,
      callback: () => {
        this.storyText.setText(this.storyText.text + fullText[charIdx++]);
        if (charIdx >= fullText.length) {
          this.isTyping = false;
          this.canAdvance = true;
        }
      },
    });
  }

  endPrologue() {
    this.cameras.main.fadeOut(1000, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('NameInputScene', this.gameData);
    });
  }

  skip() {
    if (this.typingTimer) this.typingTimer.remove();
    this.cameras.main.fadeOut(600, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('NameInputScene', this.gameData);
    });
  }

  update() {
    if (Phaser.Input.Keyboard.JustDown(this.keys.esc)) {
      this.skip();
      return;
    }
    if (!this.canAdvance) return;
    if (Phaser.Input.Keyboard.JustDown(this.keys.z) || Phaser.Input.Keyboard.JustDown(this.keys.enter)) {
      if (this.isTyping) {
        if (this.typingTimer) this.typingTimer.remove();
        this.storyText.setText(PROLOGUE_LINES[this.lineIndex]);
        this.isTyping = false;
        this.canAdvance = true;
        return;
      }
      this.showLine(this.lineIndex + 1);
    }
  }
}
