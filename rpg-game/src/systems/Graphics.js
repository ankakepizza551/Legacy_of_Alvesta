// プログラム的にゲームグラフィックスを生成する
import Phaser from 'phaser';
import { TILE_SIZE } from '../data/GameData.js';

// タイル色定義
const TILE_COLORS = {
  0: { base: 0x44aa44, detail: 0x55bb55 },  // 草
  1: { base: 0x226622, detail: 0x338833 },  // 木
  2: { base: 0x2266cc, detail: 0x3388ff },  // 水
  3: { base: 0x888888, detail: 0x999999 },  // 石畳
  4: { base: 0x885533, detail: 0x996644 },  // 建物壁
  5: { base: 0xddbb77, detail: 0xeeccaa },  // 砂
  6: { base: 0x555566, detail: 0x666677 },  // ダンジョン床
  7: { base: 0x333344, detail: 0x444455 },  // ダンジョン壁
  8: { base: 0x776655, detail: 0x998877 },  // 山
};

export function generateTileTextures(scene) {
  Object.entries(TILE_COLORS).forEach(([tileId, colors]) => {
    const key = `tile_${tileId}`;
    if (scene.textures.exists(key)) return;
    const rt = scene.add.renderTexture(0, 0, TILE_SIZE, TILE_SIZE).setVisible(false);
    const g = scene.add.graphics();

    g.fillStyle(colors.base, 1);
    g.fillRect(0, 0, TILE_SIZE, TILE_SIZE);

    // タイル別の装飾
    if (tileId === '0') { // 草
      g.fillStyle(colors.detail, 0.6);
      [[4,8],[12,4],[20,12],[8,20],[24,18]].forEach(([x, y]) => {
        g.fillRect(x, y, 4, 2);
      });
    } else if (tileId === '1') { // 木
      g.fillStyle(0x553311, 1);
      g.fillRect(12, 20, 8, 12);
      g.fillStyle(0x338833, 1);
      g.fillCircle(16, 12, 12);
      g.fillStyle(0x55aa55, 0.5);
      g.fillCircle(12, 10, 7);
    } else if (tileId === '2') { // 水
      g.fillStyle(colors.detail, 0.4);
      [[2,8],[14,4],[6,20],[20,16]].forEach(([x, y]) => {
        g.fillEllipse(x + 4, y + 2, 10, 4);
      });
    } else if (tileId === '3') { // 石畳
      g.lineStyle(1, 0x666666, 0.8);
      g.strokeRect(0, 0, TILE_SIZE, TILE_SIZE);
      g.strokeRect(0, 0, TILE_SIZE / 2, TILE_SIZE / 2);
      g.strokeRect(TILE_SIZE / 2, TILE_SIZE / 2, TILE_SIZE / 2, TILE_SIZE / 2);
    } else if (tileId === '4') { // 建物壁
      g.fillStyle(colors.detail, 0.5);
      g.fillRect(0, 0, TILE_SIZE, 4);
      g.lineStyle(1, 0x664422, 0.5);
      for (let row = 4; row < TILE_SIZE; row += 8) {
        g.strokeRect(0, row, TILE_SIZE, 8);
      }
    } else if (tileId === '8') { // 山
      g.fillStyle(0x998877, 1);
      g.fillTriangle(16, 2, 2, 30, 30, 30);
      g.fillStyle(0xffffff, 0.5);
      g.fillTriangle(16, 2, 10, 12, 22, 12);
    } else if (tileId === '6') { // ダンジョン床
      g.lineStyle(1, 0x444455, 0.8);
      g.strokeRect(0, 0, TILE_SIZE, TILE_SIZE);
      g.fillStyle(0x666677, 0.2);
      for (let i = 0; i < 5; i++) {
        const px = Phaser.Math.Between(2, TILE_SIZE - 4);
        const py = Phaser.Math.Between(2, TILE_SIZE - 4);
        g.fillRect(px, py, 2, 2);
      }
    }

    rt.draw(g, 0, 0);
    rt.saveTexture(key);
    g.destroy();
    rt.destroy();
  });
}

export function generatePlayerTextures(scene) {
  if (scene.textures.exists('player_down')) return;

  const dirs = ['down', 'up', 'left', 'right'];
  dirs.forEach(dir => {
    const rt = scene.add.renderTexture(0, 0, TILE_SIZE, TILE_SIZE).setVisible(false);
    const g = scene.add.graphics();
    drawPlayer(g, dir);
    rt.draw(g, 0, 0);
    rt.saveTexture(`player_${dir}`);
    g.destroy();
    rt.destroy();
  });
}

function drawPlayer(g, dir) {
  // 体（青いコート）
  g.fillStyle(0x2255cc, 1);
  g.fillRect(10, 16, 12, 14);

  // 頭
  g.fillStyle(0xffcc99, 1);
  g.fillCircle(16, 12, 8);

  // 顔（方向別）
  g.fillStyle(0x332200, 1);
  if (dir === 'down') {
    g.fillCircle(13, 12, 1.5);
    g.fillCircle(19, 12, 1.5);
    g.fillRect(13, 16, 6, 1);
  } else if (dir === 'up') {
    // 後ろ頭（髪）
    g.fillStyle(0x884422, 1);
    g.fillRect(8, 4, 16, 6);
  } else if (dir === 'left') {
    g.fillCircle(13, 12, 1.5);
    g.fillRect(11, 16, 4, 1);
  } else {
    g.fillCircle(19, 12, 1.5);
    g.fillRect(17, 16, 4, 1);
  }

  // 髪（上方向以外）
  if (dir !== 'up') {
    g.fillStyle(0x884422, 1);
    g.fillRect(8, 4, 16, 5);
  }

  // 剣（右方向）
  if (dir === 'right') {
    g.fillStyle(0xcccccc, 1);
    g.fillRect(22, 12, 3, 12);
    g.fillStyle(0xaa8833, 1);
    g.fillRect(20, 20, 7, 3);
  }

  // 盾（左方向）
  if (dir === 'left') {
    g.fillStyle(0x4444aa, 1);
    g.fillRect(7, 14, 5, 8);
  }

  // 足
  g.fillStyle(0x443333, 1);
  g.fillRect(10, 28, 5, 4);
  g.fillRect(17, 28, 5, 4);
}

export function generateNpcTextures(scene) {
  const npcTypes = [
    { key: 'npc_elder',  color: 0x886644, hairColor: 0xdddddd, hatColor: 0x884422 },
    { key: 'npc_inn',    color: 0xcc8844, hairColor: 0x884422, hatColor: 0xffffff },
    { key: 'npc_smith',  color: 0x664422, hairColor: 0x443322, hatColor: 0x332211 },
    { key: 'npc_person', color: 0x88aa66, hairColor: 0x553322, hatColor: 0x667744 },
    { key: 'npc_guard',  color: 0x445588, hairColor: 0x443322, hatColor: 0x223366 },
  ];

  npcTypes.forEach(({ key, color, hairColor, hatColor }) => {
    if (scene.textures.exists(key)) return;
    const rt = scene.add.renderTexture(0, 0, TILE_SIZE, TILE_SIZE).setVisible(false);
    const g = scene.add.graphics();
    drawNpc(g, color, hairColor, hatColor);
    rt.draw(g, 0, 0);
    rt.saveTexture(key);
    g.destroy();
    rt.destroy();
  });
}

function drawNpc(g, bodyColor, hairColor, hatColor) {
  g.fillStyle(bodyColor, 1);
  g.fillRect(10, 16, 12, 14);
  g.fillStyle(0xffcc99, 1);
  g.fillCircle(16, 12, 8);
  g.fillStyle(hairColor, 1);
  g.fillRect(8, 4, 16, 6);
  g.fillStyle(hatColor, 1);
  g.fillRect(6, 3, 20, 4);
  g.fillStyle(0x332200, 1);
  g.fillCircle(13, 12, 1.5);
  g.fillCircle(19, 12, 1.5);
  g.fillRect(13, 16, 6, 1);
  g.fillStyle(0x443333, 1);
  g.fillRect(10, 28, 5, 4);
  g.fillRect(17, 28, 5, 4);
}

export function generateMonsterTextures(scene, monsters) {
  Object.entries(monsters).forEach(([key, monsterData]) => {
    const texKey = `monster_${key}`;
    if (scene.textures.exists(texKey)) return;
    const rt = scene.add.renderTexture(0, 0, 80, 80).setVisible(false);
    const g = scene.add.graphics();
    drawMonster(g, monsterData, 40, 40);
    rt.draw(g, 0, 0);
    rt.saveTexture(texKey);
    g.destroy();
    rt.destroy();
  });
}

function drawMonster(g, data, cx, cy) {
  const c = data.color;
  const dark = Phaser.Display.Color.IntegerToColor(c);
  dark.darken(30);
  const darkColor = dark.color;

  if (data.id === 'slime') {
    g.fillStyle(c, 1);
    g.fillEllipse(cx, cy + 8, 48, 32);
    g.fillStyle(0xffffff, 0.8);
    g.fillCircle(cx - 8, cy, 6);
    g.fillCircle(cx + 8, cy, 6);
    g.fillStyle(0x000000, 1);
    g.fillCircle(cx - 8, cy, 3);
    g.fillCircle(cx + 8, cy, 3);
  } else if (data.id === 'goblin') {
    g.fillStyle(c, 1);
    g.fillRect(cx - 12, cy - 10, 24, 28);
    g.fillCircle(cx, cy - 14, 14);
    g.fillStyle(darkColor, 1);
    g.fillTriangle(cx - 14, cy - 14, cx - 8, cy - 24, cx - 4, cy - 14);
    g.fillTriangle(cx + 14, cy - 14, cx + 8, cy - 24, cx + 4, cy - 14);
    g.fillStyle(0xffee00, 0.9);
    g.fillCircle(cx - 5, cy - 14, 3);
    g.fillCircle(cx + 5, cy - 14, 3);
    g.fillStyle(0x000000, 1);
    g.fillCircle(cx - 5, cy - 14, 1.5);
    g.fillCircle(cx + 5, cy - 14, 1.5);
  } else if (data.id === 'skeleton') {
    g.fillStyle(c, 1);
    g.fillCircle(cx, cy - 18, 14);
    g.fillRect(cx - 6, cy - 4, 12, 22);
    // リブ
    g.fillStyle(darkColor, 0.7);
    for (let i = 0; i < 3; i++) {
      g.fillRect(cx - 10, cy + i * 6, 20, 3);
    }
    g.fillStyle(0x000000, 1);
    g.fillCircle(cx - 5, cy - 20, 3);
    g.fillCircle(cx + 5, cy - 20, 3);
    // 腕
    g.fillStyle(c, 1);
    g.fillRect(cx - 20, cy - 2, 10, 4);
    g.fillRect(cx + 10, cy - 2, 10, 4);
  } else if (data.id === 'wolf') {
    g.fillStyle(c, 1);
    g.fillEllipse(cx, cy + 4, 52, 28);
    g.fillCircle(cx + 18, cy - 8, 14);
    // 耳
    g.fillStyle(darkColor, 1);
    g.fillTriangle(cx + 12, cy - 18, cx + 18, cy - 28, cx + 24, cy - 18);
    g.fillTriangle(cx + 22, cy - 16, cx + 28, cy - 26, cx + 32, cy - 16);
    // 目
    g.fillStyle(0xff4400, 1);
    g.fillCircle(cx + 22, cy - 8, 3);
    g.fillStyle(0x000000, 1);
    g.fillCircle(cx + 22, cy - 8, 1.5);
    // 尾
    g.fillStyle(darkColor, 1);
    g.fillEllipse(cx - 22, cy - 2, 14, 8);
  } else if (data.id === 'golem') {
    g.fillStyle(c, 1);
    g.fillRect(cx - 20, cy - 20, 40, 44);
    g.fillRect(cx - 26, cy - 14, 12, 30);
    g.fillRect(cx + 14, cy - 14, 12, 30);
    g.fillStyle(darkColor, 1);
    for (let i = 0; i < 4; i++) {
      g.fillRect(cx - 18, cy - 16 + i * 10, 36, 3);
    }
    g.fillStyle(0xff6600, 1);
    g.fillCircle(cx - 6, cy - 8, 5);
    g.fillCircle(cx + 6, cy - 8, 5);
  } else if (data.id === 'darkKnight') {
    // 鎧
    g.fillStyle(darkColor, 1);
    g.fillRect(cx - 16, cy - 20, 32, 44);
    // 兜
    g.fillStyle(0x220022, 1);
    g.fillRect(cx - 14, cy - 36, 28, 20);
    // 目（赤く光る）
    g.fillStyle(0xff0000, 1);
    g.fillRect(cx - 10, cy - 28, 6, 4);
    g.fillRect(cx + 4, cy - 28, 6, 4);
    // 剣
    g.fillStyle(0x88aacc, 1);
    g.fillRect(cx + 18, cy - 24, 4, 36);
    g.fillStyle(0x886633, 1);
    g.fillRect(cx + 14, cy - 2, 12, 4);
  } else if (data.id === 'dragonBoss') {
    // 体
    g.fillStyle(c, 1);
    g.fillEllipse(cx, cy + 8, 60, 40);
    // 頭
    g.fillStyle(0xcc1100, 1);
    g.fillCircle(cx + 20, cy - 12, 20);
    // 角
    g.fillStyle(0xffaa00, 1);
    g.fillTriangle(cx + 16, cy - 28, cx + 20, cy - 44, cx + 26, cy - 28);
    g.fillTriangle(cx + 24, cy - 26, cx + 30, cy - 40, cx + 36, cy - 26);
    // 目
    g.fillStyle(0xffff00, 1);
    g.fillCircle(cx + 26, cy - 12, 5);
    g.fillStyle(0x000000, 1);
    g.fillCircle(cx + 26, cy - 12, 2.5);
    // 翼
    g.fillStyle(0x880000, 0.8);
    g.fillTriangle(cx - 10, cy - 10, cx - 40, cy - 30, cx - 10, cy + 10);
    g.fillTriangle(cx - 10, cy - 10, cx - 36, cy - 40, cx - 4, cy - 24);
    // 炎
    g.fillStyle(0xff6600, 0.9);
    g.fillEllipse(cx + 44, cy - 10, 20, 10);
    g.fillStyle(0xffff00, 0.7);
    g.fillEllipse(cx + 46, cy - 12, 14, 6);
  }
}
