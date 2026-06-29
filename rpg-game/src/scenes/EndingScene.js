import Phaser from 'phaser';
import { ENDING_LINES } from '../data/StoryData.js';

export class EndingScene extends Phaser.Scene {
  constructor() {
    super({ key: 'EndingScene' });
    this.lineIndex = 0;
    this.isTyping = false;
    this.canAdvance = false;
  }

  init(data) {
    this.playerName = data && data.playerName ? data.playerName : '勇者';
  }

  create() {
    const { width, height } = this.scale;

    // 白→黒→夜明けグラデーション演出
    this.bg = this.add.graphics();
    this.bg.fillGradientStyle(0x001133, 0x001133, 0x003366, 0x003366, 1);
    this.bg.fillRect(0, 0, width, height);

    // 太陽が昇るような光
    const glow = this.add.circle(width / 2, height * 0.4, 60, 0xffee88, 0).setDepth(1);
    this.tweens.add({ targets: glow, alpha: 0.5, scaleX: 3, scaleY: 3, duration: 3000, ease: 'Power2' });

    // 星が消えていく演出
    for (let i = 0; i < 40; i++) {
      const s = this.add.circle(
        Phaser.Math.Between(0, width), Phaser.Math.Between(0, height * 0.7),
        Phaser.Math.Between(1, 2), 0xffffff, 0.6,
      );
      this.tweens.add({ targets: s, alpha: 0, duration: Phaser.Math.Between(2000, 5000), delay: Phaser.Math.Between(0, 2000) });
    }

    // テキストエリア
    const bx = 40, by = height * 0.5, bw = width - 80, bh = 150;
    const textBg = this.add.graphics().setDepth(10);
    textBg.fillStyle(0x000011, 0.88);
    textBg.fillRoundedRect(bx, by, bw, bh, 10);
    textBg.lineStyle(2, 0x88aaff, 1);
    textBg.strokeRoundedRect(bx, by, bw, bh, 10);

    this.storyText = this.add.text(bx + 20, by + 16, '', {
      fontSize: '15px', color: '#ddeeff',
      stroke: '#000', strokeThickness: 3,
      wordWrap: { width: bw - 40 },
      lineSpacing: 8,
    }).setDepth(11);

    this.nextIcon = this.add.text(bx + bw - 24, by + bh - 20, '▼', {
      fontSize: '14px', color: '#6688cc',
    }).setAlpha(0).setDepth(11);
    this.tweens.add({ targets: this.nextIcon, alpha: 1, duration: 600, yoyo: true, repeat: -1 });

    this.keys = this.input.keyboard.addKeys({
      z:     Phaser.Input.Keyboard.KeyCodes.Z,
      enter: Phaser.Input.Keyboard.KeyCodes.ENTER,
    });

    this.cameras.main.fadeIn(1500);
    this.time.delayedCall(2000, () => this.showLine(0));
  }

  showLine(index) {
    if (index >= ENDING_LINES.length) {
      this.showCredits();
      return;
    }
    this.lineIndex = index;
    this.isTyping = true;
    this.canAdvance = false;
    const fullText = ENDING_LINES[index];
    let charIdx = 0;
    this.storyText.setText('');

    if (this.typingTimer) this.typingTimer.remove();

    if (fullText === '' || fullText === '……') {
      this.storyText.setText(fullText);
      this.isTyping = false;
      this.canAdvance = true;
      return;
    }

    this.typingTimer = this.time.addEvent({
      delay: 50,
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

  showCredits() {
    const { width, height } = this.scale;

    this.storyText.destroy();
    this.nextIcon.destroy();

    // 背景を夜明けに変更
    this.tweens.add({
      targets: this.bg,
      duration: 2000,
      onUpdate: (tween) => {
        const p = tween.progress;
        this.bg.clear();
        const c1 = Phaser.Display.Color.Interpolate.ColorWithColor(
          { r: 0, g: 17, b: 51 }, { r: 255, g: 200, b: 100 }, 100, Math.floor(p * 100),
        );
        this.bg.fillStyle(Phaser.Display.Color.GetColor(c1.r, c1.g, c1.b), 1);
        this.bg.fillRect(0, 0, width, height);
      },
    });

    const credit = this.add.text(width / 2, height * 0.35, [
      'RELIC HUNTERS',
      '〜 ガリアント連邦・Ωエンジン阻止作戦 〜',
      '',
      'GAME CLEAR',
      `${this.playerName}の功績は永遠に語り継がれるだろう。`,
      '',
      'プレイありがとうございました！',
    ].join('\n'), {
      fontSize: '18px', color: '#ffd700',
      stroke: '#000', strokeThickness: 4,
      align: 'center', lineSpacing: 12,
    }).setOrigin(0.5).setAlpha(0).setDepth(15);

    this.tweens.add({ targets: credit, alpha: 1, duration: 2000, delay: 500 });

    const retBtn = this.add.text(width / 2, height * 0.78, '[ タイトルに戻る ]', {
      fontSize: '18px', color: '#aaddff',
      stroke: '#000', strokeThickness: 4,
      backgroundColor: '#00002288',
      padding: { x: 12, y: 6 },
    }).setOrigin(0.5).setAlpha(0).setDepth(15).setInteractive();

    retBtn.on('pointerdown', () => this.returnToTitle());
    retBtn.on('pointerover', () => retBtn.setColor('#ffffff'));
    retBtn.on('pointerout', () => retBtn.setColor('#aaddff'));
    this.tweens.add({ targets: retBtn, alpha: 1, duration: 1000, delay: 2000 });

    const enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    const zKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
    this.time.delayedCall(3000, () => {
      enterKey.on('down', () => this.returnToTitle());
      zKey.on('down', () => this.returnToTitle());
    });
  }

  returnToTitle() {
    this.cameras.main.fadeOut(1000, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start('TitleScene');
    });
  }

  update() {
    if (!this.canAdvance) return;
    if (Phaser.Input.Keyboard.JustDown(this.keys.z) || Phaser.Input.Keyboard.JustDown(this.keys.enter)) {
      if (this.isTyping) {
        if (this.typingTimer) this.typingTimer.remove();
        this.storyText.setText(ENDING_LINES[this.lineIndex]);
        this.isTyping = false;
        this.canAdvance = true;
        return;
      }
      this.showLine(this.lineIndex + 1);
    }
  }
}
