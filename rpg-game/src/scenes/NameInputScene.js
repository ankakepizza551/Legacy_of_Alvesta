import Phaser from 'phaser';
import { CHARACTERS } from '../data/StoryData.js';
import { INITIAL_FLAGS } from '../data/StoryData.js';

const CHAR_TABLE = [
  'あいうえおかきくけこさしすせそたちつてとなにぬねの',
  'はひふへほまみむめもやゆよらりるれろわをん',
  'アイウエオカキクケコサシスセソタチツテトナニヌネノ',
  'ハヒフヘホマミムメモヤユヨラリルレロワヲン',
  'ａｂｃｄｅｆｇｈｉｊｋｌｍｎｏｐｑｒｓｔｕｖｗｘｙｚ',
  'ＡＢＣＤＥＦＧＨＩＪＫＬＭＮＯＰＱＲＳＴＵＶＷＸＹＺ',
  '！？・ー〜～０１２３４５６７８９　　　　　　　　　　',
];

const MAX_NAME_LENGTH = 6;

export class NameInputScene extends Phaser.Scene {
  constructor() {
    super({ key: 'NameInputScene' });
    this.name = CHARACTERS.hero.defaultName;
    this.tabIdx = 0;
    this.charRow = 0;
    this.charCol = 0;
    this.canInput = false;
  }

  init(data) {
    this.gameData = data;
  }

  create() {
    const { width, height } = this.scale;

    // 背景
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x000022, 0x000022, 0x001133, 0x001133, 1);
    bg.fillRect(0, 0, width, height);

    // タイトル
    this.add.text(width / 2, 28, '主人公の名前を入力してください', {
      fontSize: '18px', color: '#aaccff', stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5);

    // 名前表示エリア
    const nameBoxX = width / 2 - 120;
    const nameBg = this.add.graphics();
    nameBg.fillStyle(0x000044, 0.95);
    nameBg.fillRoundedRect(nameBoxX, 55, 240, 48, 8);
    nameBg.lineStyle(2, 0x88aaff, 1);
    nameBg.strokeRoundedRect(nameBoxX, 55, 240, 48, 8);

    this.nameText = this.add.text(width / 2, 79, this.name, {
      fontSize: '28px', color: '#ffd700', stroke: '#000', strokeThickness: 4,
    }).setOrigin(0.5);

    // カーソル（点滅）
    this.nameCursor = this.add.text(0, 79, '_', {
      fontSize: '28px', color: '#ffffff',
    }).setOrigin(0, 0.5);
    this.tweens.add({ targets: this.nameCursor, alpha: 0, duration: 500, yoyo: true, repeat: -1 });

    // タブ（行区分）
    const tabLabels = ['あ行〜', 'は行〜', 'Ａ〜Ｚ', 'ａ〜ｚ', '記号', '削除', '決定'];
    // ※ 実際はCHAR_TABLEで行ごとに選択

    // 文字グリッド
    this.charButtons = [];
    this.createCharGrid();

    // ショートカットボタン
    this.createActionButtons();

    // 操作説明
    this.add.text(width / 2, height - 16, '矢印：選択  Z/Enter：入力  X：削除  Enter確定ボタン：決定', {
      fontSize: '11px', color: '#556677',
    }).setOrigin(0.5, 1);

    // デフォルト名プリセット
    this.add.text(width / 2 + 128, 79, `(初期名: ${CHARACTERS.hero.defaultName})`, {
      fontSize: '12px', color: '#445566',
    }).setOrigin(0, 0.5);

    this.keys = this.input.keyboard.addKeys({
      up:    Phaser.Input.Keyboard.KeyCodes.UP,
      down:  Phaser.Input.Keyboard.KeyCodes.DOWN,
      left:  Phaser.Input.Keyboard.KeyCodes.LEFT,
      right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
      z:     Phaser.Input.Keyboard.KeyCodes.Z,
      enter: Phaser.Input.Keyboard.KeyCodes.ENTER,
      x:     Phaser.Input.Keyboard.KeyCodes.X,
    });

    this.cameras.main.fadeIn(400);
    this.time.delayedCall(400, () => { this.canInput = true; });
    this.updateNameDisplay();
    this.highlightChar();
  }

  createCharGrid() {
    const { width, height } = this.scale;
    const startX = 20, startY = 120;
    const cellW = 28, cellH = 28;
    const cols = Math.floor((width - 40) / cellW);

    // 全文字をフラットに展開（24文字ずつ行区切り）
    const allChars = CHAR_TABLE.join('');
    this.flatChars = allChars.split('');

    this.gridCols = cols;
    this.gridRows = Math.ceil(this.flatChars.length / cols);

    this.charButtons = [];
    this.flatChars.forEach((ch, i) => {
      const row = Math.floor(i / cols);
      const col = i % cols;
      const x = startX + col * cellW;
      const y = startY + row * cellH;

      if (ch === '　') {
        this.charButtons.push(null);
        return;
      }

      const btn = this.add.text(x + cellW / 2, y + cellH / 2, ch, {
        fontSize: '15px', color: '#ddeeff',
        stroke: '#000', strokeThickness: 2,
      }).setOrigin(0.5).setInteractive();

      btn.on('pointerdown', () => this.inputChar(ch));
      this.charButtons.push(btn);
    });

    // 選択カーソル
    this.gridCursor = this.add.graphics();
    this.charRow = 0;
    this.charCol = 0;
  }

  createActionButtons() {
    const { width, height } = this.scale;
    const btnY = height - 55;

    // 削除ボタン
    const delBtn = this.add.text(width / 2 - 100, btnY, '【 削除 】', {
      fontSize: '16px', color: '#ff8888',
      stroke: '#000', strokeThickness: 3,
      backgroundColor: '#330000aa',
      padding: { x: 8, y: 4 },
    }).setOrigin(0.5).setInteractive();
    delBtn.on('pointerdown', () => this.deleteLast());

    // 決定ボタン
    const okBtn = this.add.text(width / 2 + 100, btnY, '【 決定 】', {
      fontSize: '16px', color: '#88ff88',
      stroke: '#000', strokeThickness: 3,
      backgroundColor: '#003300aa',
      padding: { x: 8, y: 4 },
    }).setOrigin(0.5).setInteractive();
    okBtn.on('pointerdown', () => this.confirm());

    this.delBtn = delBtn;
    this.okBtn  = okBtn;
  }

  updateNameDisplay() {
    this.nameText.setText(this.name.length > 0 ? this.name : '　');
    const nameW = this.name.length > 0 ? this.nameText.width : 0;
    this.nameCursor.setPosition(this.scale.width / 2 + nameW / 2 + 2, 79);
  }

  highlightChar() {
    this.gridCursor.clear();
    const { width } = this.scale;
    const startX = 20, startY = 120;
    const cellW = 28, cellH = 28;
    const cols = Math.floor((width - 40) / cellW);

    const idx = this.charRow * cols + this.charCol;
    if (idx < 0 || idx >= this.charButtons.length) return;

    const row = this.charRow;
    const col = this.charCol;
    const x = startX + col * cellW;
    const y = startY + row * cellH;

    this.gridCursor.lineStyle(2, 0xffd700, 1);
    this.gridCursor.strokeRect(x, y, cellW, cellH);
    this.gridCursor.fillStyle(0xffd700, 0.2);
    this.gridCursor.fillRect(x, y, cellW, cellH);
  }

  inputChar(ch) {
    if (this.name.length >= MAX_NAME_LENGTH) return;
    this.name += ch;
    this.updateNameDisplay();
  }

  deleteLast() {
    if (this.name.length === 0) return;
    this.name = this.name.slice(0, -1);
    this.updateNameDisplay();
  }

  confirm() {
    const finalName = this.name.trim() || CHARACTERS.hero.defaultName;
    this.cameras.main.fadeOut(600, 0, 0, 0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      const data = { ...this.gameData };
      data.player.name = finalName;
      data.flags = { ...INITIAL_FLAGS };
      this.scene.start('WorldScene', data);
    });
  }

  update() {
    if (!this.canInput) return;
    const { keys } = this;
    const { width } = this.scale;
    const cols = Math.floor((width - 40) / 28);

    if (Phaser.Input.Keyboard.JustDown(keys.right)) {
      this.charCol = Math.min(cols - 1, this.charCol + 1);
      this.highlightChar();
    }
    if (Phaser.Input.Keyboard.JustDown(keys.left)) {
      this.charCol = Math.max(0, this.charCol - 1);
      this.highlightChar();
    }
    if (Phaser.Input.Keyboard.JustDown(keys.down)) {
      this.charRow = Math.min(this.gridRows - 1, this.charRow + 1);
      this.highlightChar();
    }
    if (Phaser.Input.Keyboard.JustDown(keys.up)) {
      this.charRow = Math.max(0, this.charRow - 1);
      this.highlightChar();
    }
    if (Phaser.Input.Keyboard.JustDown(keys.z)) {
      const idx = this.charRow * cols + this.charCol;
      const btn = this.charButtons[idx];
      if (btn) this.inputChar(btn.text);
    }
    if (Phaser.Input.Keyboard.JustDown(keys.x)) {
      this.deleteLast();
    }
    if (Phaser.Input.Keyboard.JustDown(keys.enter)) {
      this.confirm();
    }
  }
}
