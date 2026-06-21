import Phaser from 'phaser';
import { NPC_DIALOGUES } from '../data/GameData.js';

export class DialogScene extends Phaser.Scene {
  constructor() {
    super({ key: 'DialogScene' });
    this.lineIndex = 0;
    this.lines = [];
    this.isTyping = false;
    this.currentText = '';
    this.typingTimer = null;
    this.canAdvance = false;
  }

  init(data) {
    this.npcName   = data.npcName || 'NPC';
    this.isInn     = data.isInn || false;
    this.player    = data.player;
    this.lines     = NPC_DIALOGUES[data.dialogue] || ['...'];
    this.lineIndex = 0;
  }

  create() {
    const { width, height } = this.scale;

    // 半透明オーバーレイ
    this.add.rectangle(0, 0, width, height, 0x000000, 0.35).setOrigin(0).setDepth(40);

    // ダイアログウィンドウ
    const bx = 8, by = height - 110, bw = width - 16, bh = 100;
    this.dialogBg = this.add.graphics().setDepth(41);
    this.dialogBg.fillStyle(0x000033, 0.95);
    this.dialogBg.fillRoundedRect(bx, by, bw, bh, 10);
    this.dialogBg.lineStyle(2, 0x88aaff, 1);
    this.dialogBg.strokeRoundedRect(bx, by, bw, bh, 10);

    // 名前タグ
    this.namePlate = this.add.graphics().setDepth(41);
    this.namePlate.fillStyle(0x000066, 1);
    this.namePlate.fillRoundedRect(bx, by - 28, 120, 28, 6);
    this.namePlate.lineStyle(2, 0x88aaff, 1);
    this.namePlate.strokeRoundedRect(bx, by - 28, 120, 28, 6);

    this.add.text(bx + 10, by - 22, this.npcName, {
      fontSize: '15px', color: '#88ccff', stroke: '#000', strokeThickness: 3,
    }).setDepth(42);

    // 本文テキスト
    this.bodyText = this.add.text(bx + 14, by + 12, '', {
      fontSize: '15px',
      color: '#ffffff',
      stroke: '#000',
      strokeThickness: 3,
      wordWrap: { width: bw - 28 },
      lineSpacing: 4,
    }).setDepth(42);

    // 「次へ」アイコン
    this.nextIcon = this.add.text(bx + bw - 24, by + bh - 18, '▼', {
      fontSize: '14px', color: '#88aaff',
    }).setDepth(42).setAlpha(0);

    this.tweens.add({
      targets: this.nextIcon,
      alpha: 1,
      duration: 600,
      yoyo: true,
      repeat: -1,
    });

    // キーボード
    this.keys = this.input.keyboard.addKeys({
      z:     Phaser.Input.Keyboard.KeyCodes.Z,
      enter: Phaser.Input.Keyboard.KeyCodes.ENTER,
      esc:   Phaser.Input.Keyboard.KeyCodes.ESC,
      x:     Phaser.Input.Keyboard.KeyCodes.X,
    });

    this.cameras.main.fadeIn(200);
    this.showLine(this.lineIndex);
  }

  showLine(index) {
    if (index >= this.lines.length) {
      this.endDialogue();
      return;
    }
    this.isTyping = true;
    this.canAdvance = false;
    this.currentText = '';
    const fullText = this.lines[index];
    let charIdx = 0;
    this.bodyText.setText('');

    if (this.typingTimer) this.typingTimer.remove();
    this.typingTimer = this.time.addEvent({
      delay: 40,
      repeat: fullText.length - 1,
      callback: () => {
        this.currentText += fullText[charIdx++];
        this.bodyText.setText(this.currentText);
        if (charIdx >= fullText.length) {
          this.isTyping = false;
          this.canAdvance = true;
        }
      },
    });
  }

  endDialogue() {
    if (this.isInn) {
      this.showInnChoice();
    } else {
      this.close(false);
    }
  }

  showInnChoice() {
    const { width, height } = this.scale;
    this.bodyText.setText('HP・MPを全快します。\n宿泊しますか？（50G）');

    const choicePanel = this.add.graphics().setDepth(45);
    choicePanel.fillStyle(0x000044, 0.98);
    choicePanel.fillRoundedRect(width / 2 - 80, height * 0.45, 160, 60, 8);
    choicePanel.lineStyle(2, 0x88aaff, 1);
    choicePanel.strokeRoundedRect(width / 2 - 80, height * 0.45, 160, 60, 8);

    let choiceIdx = 0;
    const choices = ['はい', 'いいえ'];
    const choiceText = this.add.text(width / 2, height * 0.45 + 10, '', {
      fontSize: '16px', color: '#fff', stroke: '#000', strokeThickness: 3, lineSpacing: 6,
    }).setOrigin(0.5, 0).setDepth(46);

    const render = () => {
      choiceText.setText(choices.map((c, i) => (i === choiceIdx ? `▶ ${c}` : `  ${c}`)).join('\n'));
    };
    render();

    const downKey  = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN);
    const upKey    = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP);
    const confirmKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
    const confirm2   = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

    const handler = () => {
      if (Phaser.Input.Keyboard.JustDown(downKey) || Phaser.Input.Keyboard.JustDown(upKey)) {
        choiceIdx = 1 - choiceIdx;
        render();
      }
      if (Phaser.Input.Keyboard.JustDown(confirmKey) || Phaser.Input.Keyboard.JustDown(confirm2)) {
        choicePanel.destroy();
        choiceText.destroy();
        this.input.keyboard.removeKey(downKey);
        this.input.keyboard.removeKey(upKey);
        this.input.keyboard.removeKey(confirmKey);
        this.input.keyboard.removeKey(confirm2);
        if (choiceIdx === 0) {
          if (this.player.gold >= 50) {
            this.player.gold -= 50;
            this.close(true);
          } else {
            this.bodyText.setText('ゴールドが足りない...');
            this.time.delayedCall(1200, () => this.close(false));
          }
        } else {
          this.close(false);
        }
      }
    };

    this.events.on('update', handler);
  }

  close(healed) {
    this.cameras.main.fadeOut(200, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.stop(this.scene.key);
      this.scene.wake('WorldScene');
      if (healed) {
        const world = this.scene.get('WorldScene');
        if (world) {
          world.player.hp = world.player.maxHp;
          world.player.mp = world.player.maxMp;
          world.player.gold = this.player.gold;
          world.updateHud();
          world.showNotification('HP・MPが全快した！');
        }
      }
    });
  }

  update() {
    if (!this.canAdvance) return;

    if (Phaser.Input.Keyboard.JustDown(this.keys.z) ||
        Phaser.Input.Keyboard.JustDown(this.keys.enter)) {
      // テキストが途中なら全表示
      if (this.isTyping) {
        if (this.typingTimer) this.typingTimer.remove();
        this.bodyText.setText(this.lines[this.lineIndex]);
        this.isTyping = false;
        this.canAdvance = true;
        return;
      }
      this.lineIndex++;
      this.showLine(this.lineIndex);
    }

    if (Phaser.Input.Keyboard.JustDown(this.keys.esc) ||
        Phaser.Input.Keyboard.JustDown(this.keys.x)) {
      this.close(false);
    }
  }
}
