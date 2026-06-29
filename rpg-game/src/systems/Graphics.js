// プログラム的にゲームグラフィックスを生成する（現代×機械廃墟テーマ）
import Phaser from 'phaser';
import { TILE_SIZE } from '../data/GameData.js';

// タイル色定義（現代都市×廃墟）
const TILE_COLORS = {
  0: { base: 0x444444, detail: 0x555555 },  // アスファルト道路
  1: { base: 0x334455, detail: 0x445566 },  // ビル壁
  2: { base: 0x2266cc, detail: 0x3388ff },  // 水
  3: { base: 0x888888, detail: 0x999999 },  // 石畳広場
  4: { base: 0x553322, detail: 0x664433 },  // 建物内壁
  5: { base: 0x886655, detail: 0x997766 },  // 瓦礫
  6: { base: 0x223344, detail: 0x334455 },  // 遺跡内部（機械フロア）
  7: { base: 0x112233, detail: 0x223344 },  // 遺跡壁
  8: { base: 0x445566, detail: 0x556677 },  // 柱・機械装置
};

export function generateTileTextures(scene) {
  Object.entries(TILE_COLORS).forEach(([tileId, colors]) => {
    const key = 'tile_' + tileId;
    if (scene.textures.exists(key)) return;
    const rt = scene.add.renderTexture(0, 0, TILE_SIZE, TILE_SIZE).setVisible(false);
    const g  = scene.add.graphics();

    g.fillStyle(colors.base, 1);
    g.fillRect(0, 0, TILE_SIZE, TILE_SIZE);

    if (tileId === '0') {  // アスファルト
      g.lineStyle(1, 0x333333, 0.8);
      g.strokeRect(0, 0, TILE_SIZE, TILE_SIZE);
      // 車線マーク風
      g.fillStyle(0x555555, 0.4);
      g.fillRect(14, 0, 4, TILE_SIZE);
    } else if (tileId === '1') {  // ビル壁
      g.fillStyle(colors.detail, 0.5);
      // 窓
      g.fillStyle(0x88ccff, 0.6);
      g.fillRect(4, 4, 10, 8);
      g.fillRect(18, 4, 10, 8);
      g.fillRect(4, 18, 10, 8);
      g.fillRect(18, 18, 10, 8);
      g.lineStyle(1, 0x223344, 0.5);
      g.strokeRect(0, 0, TILE_SIZE, TILE_SIZE);
    } else if (tileId === '2') {  // 水
      g.fillStyle(colors.detail, 0.4);
      [[2,8],[14,4],[6,20],[20,16]].forEach(([x, y]) => {
        g.fillEllipse(x + 4, y + 2, 10, 4);
      });
    } else if (tileId === '3') {  // 石畳
      g.lineStyle(1, 0x666666, 0.7);
      g.strokeRect(0, 0, TILE_SIZE, TILE_SIZE);
      g.strokeRect(0, 0, TILE_SIZE / 2, TILE_SIZE / 2);
      g.strokeRect(TILE_SIZE / 2, TILE_SIZE / 2, TILE_SIZE / 2, TILE_SIZE / 2);
    } else if (tileId === '4') {  // 建物内壁
      g.fillStyle(colors.detail, 0.4);
      for (let row = 0; row < TILE_SIZE; row += 8) {
        g.lineStyle(1, 0x442211, 0.3);
        g.strokeRect(0, row, TILE_SIZE, 8);
      }
    } else if (tileId === '5') {  // 瓦礫
      g.fillStyle(0x665544, 0.7);
      // コンクリート破片
      [[2,4,8,6],[12,8,10,5],[6,16,12,4],[20,2,8,8],[18,18,8,6]].forEach(([x,y,w,h]) => {
        g.fillRect(x, y, w, h);
      });
      g.fillStyle(0x886633, 0.4);
      g.fillRect(0, 28, TILE_SIZE, 4);
    } else if (tileId === '6') {  // 遺跡内部
      // 機械的な床パターン
      g.lineStyle(1, 0x334466, 0.9);
      g.strokeRect(0, 0, TILE_SIZE, TILE_SIZE);
      g.strokeRect(4, 4, TILE_SIZE - 8, TILE_SIZE - 8);
      // 回路パターン風
      g.fillStyle(0x224488, 0.5);
      g.fillRect(0, 14, TILE_SIZE, 2);
      g.fillRect(14, 0, 2, TILE_SIZE);
      // 発光ポイント
      g.fillStyle(0x44aaff, 0.8);
      g.fillCircle(16, 16, 2);
    } else if (tileId === '7') {  // 遺跡壁
      g.lineStyle(1, 0x223344, 0.6);
      g.strokeRect(0, 0, TILE_SIZE, TILE_SIZE);
      g.fillStyle(0x112244, 0.4);
      g.fillRect(4, 4, TILE_SIZE - 8, TILE_SIZE - 8);
    } else if (tileId === '8') {  // 機械装置/柱
      g.fillStyle(0x334455, 1);
      g.fillRect(0, 0, TILE_SIZE, TILE_SIZE);
      // 機械パーツ風
      g.fillStyle(0x445566, 1);
      g.fillRect(6, 6, 20, 20);
      g.fillStyle(0x44aaff, 0.8);
      g.fillCircle(16, 16, 6);
      g.fillStyle(0x002244, 1);
      g.fillCircle(16, 16, 3);
      g.lineStyle(2, 0x44aaff, 0.6);
      g.strokeRect(4, 4, 24, 24);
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
    const g  = scene.add.graphics();
    drawPlayer(g, dir);
    rt.draw(g, 0, 0);
    rt.saveTexture('player_' + dir);
    g.destroy();
    rt.destroy();
  });
}

function drawPlayer(g, dir) {
  // ハンタースーツ（現代的）
  g.fillStyle(0x334466, 1);  // 紺色スーツ
  g.fillRect(10, 16, 12, 14);

  // 頭部（ヘルメット風）
  g.fillStyle(0x445577, 1);
  g.fillCircle(16, 12, 8);
  g.fillStyle(0x88aacc, 0.7);
  g.fillEllipse(16, 11, 12, 8);  // バイザー

  // 顔部分
  g.fillStyle(0xffcc99, 1);
  if (dir !== 'up') {
    g.fillRect(11, 9, 10, 6);
  }

  // 目（バイザー越し）
  g.fillStyle(0x44ffff, 1);
  if (dir === 'down') {
    g.fillRect(12, 11, 3, 2);
    g.fillRect(17, 11, 3, 2);
  } else if (dir === 'left') {
    g.fillRect(11, 11, 3, 2);
  } else if (dir === 'right') {
    g.fillRect(18, 11, 3, 2);
  }

  // ハンタースーツ詳細
  g.fillStyle(0x223355, 1);
  g.fillRect(10, 24, 6, 6);   // ベルトポーチ

  // 武器（スタンガン風）
  if (dir === 'right') {
    g.fillStyle(0x888888, 1);
    g.fillRect(22, 16, 4, 10);
    g.fillStyle(0x44ffff, 0.8);
    g.fillRect(22, 18, 2, 2);
  }
  if (dir === 'left') {
    g.fillStyle(0x888888, 1);
    g.fillRect(6, 16, 4, 10);
    g.fillStyle(0x44ffff, 0.8);
    g.fillRect(8, 18, 2, 2);
  }

  // ブーツ
  g.fillStyle(0x222233, 1);
  g.fillRect(10, 28, 5, 4);
  g.fillRect(17, 28, 5, 4);
}

export function generateNpcTextures(scene) {
  const npcTypes = [
    { key: 'npc_elder',  bodyColor: 0x445566, hairColor: 0xcccccc, accent: 0xffd700 },
    { key: 'npc_inn',    bodyColor: 0x774422, hairColor: 0x884422, accent: 0xffffff },
    { key: 'npc_smith',  bodyColor: 0x553322, hairColor: 0x443322, accent: 0xff6600 },
    { key: 'npc_person', bodyColor: 0x336655, hairColor: 0x553322, accent: 0x88ccff },
    { key: 'npc_guard',  bodyColor: 0x223366, hairColor: 0x443322, accent: 0x4488ff },
  ];

  npcTypes.forEach(({ key, bodyColor, hairColor, accent }) => {
    if (scene.textures.exists(key)) return;
    const rt = scene.add.renderTexture(0, 0, TILE_SIZE, TILE_SIZE).setVisible(false);
    const g  = scene.add.graphics();
    drawNpc(g, bodyColor, hairColor, accent);
    rt.draw(g, 0, 0);
    rt.saveTexture(key);
    g.destroy();
    rt.destroy();
  });
}

function drawNpc(g, bodyColor, hairColor, accent) {
  g.fillStyle(bodyColor, 1);
  g.fillRect(10, 16, 12, 14);
  g.fillStyle(0xffcc99, 1);
  g.fillCircle(16, 12, 8);
  g.fillStyle(hairColor, 1);
  g.fillRect(8, 4, 16, 6);
  // アクセント（バッジ・ネクタイなど）
  g.fillStyle(accent, 0.9);
  g.fillRect(14, 17, 4, 5);
  g.fillStyle(0x332200, 1);
  g.fillCircle(13, 12, 1.5);
  g.fillCircle(19, 12, 1.5);
  g.fillRect(13, 16, 6, 1);
  g.fillStyle(0x222233, 1);
  g.fillRect(10, 28, 5, 4);
  g.fillRect(17, 28, 5, 4);
}

export function generateMonsterTextures(scene, monsters) {
  Object.entries(monsters).forEach(([key, monsterData]) => {
    const texKey = 'monster_' + key;
    if (scene.textures.exists(texKey)) return;
    const rt = scene.add.renderTexture(0, 0, 96, 96).setVisible(false);
    const g  = scene.add.graphics();
    drawMonster(g, monsterData, 48, 52);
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
  const light = Phaser.Display.Color.IntegerToColor(c);
  light.lighten(40);
  const lightColor = light.color;

  const id = data.id;

  if (id === 'scoutDrone') {
    // 小型ドローン
    g.fillStyle(c, 1);
    g.fillEllipse(cx, cy, 40, 18);
    // プロペラ
    g.fillStyle(lightColor, 0.8);
    g.fillRect(cx - 22, cy - 4, 18, 4);
    g.fillRect(cx + 4,  cy - 4, 18, 4);
    // カメラアイ
    g.fillStyle(0xff2200, 1);
    g.fillCircle(cx, cy, 5);
    g.fillStyle(0x000000, 1);
    g.fillCircle(cx, cy, 2.5);
    // 発光リング
    g.lineStyle(2, 0x44ffff, 0.7);
    g.strokeCircle(cx, cy, 7);
    // 脚
    g.fillStyle(darkColor, 1);
    g.fillRect(cx - 6, cy + 8, 3, 8);
    g.fillRect(cx + 3, cy + 8, 3, 8);
  }

  else if (id === 'guardBot') {
    // ガードロボット
    g.fillStyle(c, 1);
    g.fillRect(cx - 14, cy - 14, 28, 32);
    // 頭部
    g.fillStyle(darkColor, 1);
    g.fillRect(cx - 12, cy - 26, 24, 16);
    // 目（赤いスキャナー）
    g.fillStyle(0xff4400, 1);
    g.fillRect(cx - 10, cy - 20, 20, 5);
    // パネルライン
    g.lineStyle(2, lightColor, 0.6);
    g.strokeRect(cx - 12, cy - 14, 24, 32);
    g.strokeRect(cx - 8, cy - 6, 16, 20);
    // 腕
    g.fillStyle(darkColor, 1);
    g.fillRect(cx - 22, cy - 10, 8, 20);
    g.fillRect(cx + 14, cy - 10, 8, 20);
    // 武器
    g.fillStyle(0x888888, 1);
    g.fillRect(cx - 28, cy - 4, 8, 4);
    g.fillRect(cx + 20, cy - 4, 8, 4);
  }

  else if (id === 'machinaWolf') {
    // 機械狼
    g.fillStyle(c, 1);
    g.fillEllipse(cx - 5, cy + 6, 52, 26);
    // 頭部
    g.fillStyle(darkColor, 1);
    g.fillEllipse(cx + 16, cy - 6, 30, 24);
    // 耳（アンテナ）
    g.fillStyle(lightColor, 1);
    g.fillRect(cx + 10, cy - 20, 3, 14);
    g.fillRect(cx + 20, cy - 18, 3, 12);
    // 目（スキャナー）
    g.fillStyle(0xff8800, 1);
    g.fillCircle(cx + 20, cy - 5, 4);
    g.fillStyle(0x000000, 1);
    g.fillCircle(cx + 20, cy - 5, 2);
    // 脚
    g.fillStyle(darkColor, 1);
    for (let i = 0; i < 4; i++) {
      g.fillRect(cx - 18 + i * 12, cy + 16, 6, 12);
    }
    // 尻尾
    g.fillStyle(lightColor, 0.7);
    g.fillEllipse(cx - 24, cy, 14, 6);
  }

  else if (id === 'armoredUnit') {
    // 重装甲ユニット
    g.fillStyle(c, 1);
    g.fillRect(cx - 18, cy - 18, 36, 40);
    // 頭部（ヘルメット）
    g.fillStyle(darkColor, 1);
    g.fillRect(cx - 14, cy - 30, 28, 16);
    // バイザー
    g.fillStyle(0xff0000, 0.8);
    g.fillRect(cx - 12, cy - 26, 24, 6);
    // 装甲プレート
    g.lineStyle(2, lightColor, 0.7);
    g.strokeRect(cx - 16, cy - 16, 32, 36);
    g.strokeRect(cx - 10, cy - 6, 20, 20);
    // シールド
    g.fillStyle(darkColor, 1);
    g.fillRect(cx - 28, cy - 14, 12, 24);
    g.lineStyle(2, lightColor, 0.5);
    g.strokeRect(cx - 28, cy - 14, 12, 24);
    // 武器（ランス）
    g.fillStyle(0x888888, 1);
    g.fillRect(cx + 18, cy - 20, 4, 32);
    g.fillStyle(lightColor, 1);
    g.fillTriangle(cx + 20, cy - 28, cx + 16, cy - 20, cx + 24, cy - 20);
  }

  else if (id === 'eliteGuard') {
    // エリートガード
    g.fillStyle(c, 1);
    g.fillRect(cx - 14, cy - 20, 28, 38);
    g.fillStyle(darkColor, 1);
    g.fillRect(cx - 12, cy - 32, 24, 16);
    g.fillStyle(0x4488ff, 1);
    g.fillRect(cx - 10, cy - 28, 20, 6);
    // エネルギーコア（胸）
    g.fillStyle(0x44ffff, 1);
    g.fillCircle(cx, cy, 7);
    g.fillStyle(0x002244, 1);
    g.fillCircle(cx, cy, 4);
    g.fillStyle(0x44ffff, 0.5);
    g.fillCircle(cx, cy, 2);
    // 腕
    g.fillStyle(c, 1);
    g.fillRect(cx - 22, cy - 14, 8, 26);
    g.fillRect(cx + 14, cy - 14, 8, 26);
    // ビームガン
    g.fillStyle(0x888888, 1);
    g.fillRect(cx + 22, cy - 8, 14, 5);
    g.fillStyle(0x44ffff, 0.8);
    g.fillCircle(cx + 36, cy - 6, 3);
  }

  else if (id === 'golem') {
    // マキナ・コロッサス（巨大機械）
    g.fillStyle(c, 1);
    g.fillRect(cx - 24, cy - 24, 48, 50);
    // 頭部（巨大）
    g.fillStyle(darkColor, 1);
    g.fillRect(cx - 18, cy - 40, 36, 20);
    // 目（複眼レーダー）
    g.fillStyle(0xff2200, 1);
    g.fillCircle(cx - 8, cy - 32, 6);
    g.fillCircle(cx + 8, cy - 32, 6);
    g.fillStyle(0x000000, 1);
    g.fillCircle(cx - 8, cy - 32, 3);
    g.fillCircle(cx + 8, cy - 32, 3);
    // 装甲ライン
    g.lineStyle(3, lightColor, 0.6);
    g.strokeRect(cx - 22, cy - 22, 44, 48);
    // コア
    g.fillStyle(0xff6600, 1);
    g.fillCircle(cx, cy - 4, 10);
    g.fillStyle(0xffcc00, 0.8);
    g.fillCircle(cx, cy - 4, 5);
    // 巨大腕
    g.fillStyle(c, 1);
    g.fillRect(cx - 38, cy - 20, 16, 34);
    g.fillRect(cx + 22, cy - 20, 16, 34);
    // 拳（武器）
    g.fillStyle(darkColor, 1);
    g.fillRect(cx - 38, cy + 10, 16, 16);
    g.fillRect(cx + 22, cy + 10, 16, 16);
  }

  else if (id === 'darkKnight') {
    // ヴォルド（古代遺物鎧）
    g.fillStyle(darkColor, 1);
    g.fillRect(cx - 16, cy - 22, 32, 46);
    // 頭部（古代ヘルム）
    g.fillStyle(0x110033, 1);
    g.fillRect(cx - 14, cy - 38, 28, 20);
    // 紫のバイザー
    g.fillStyle(0x8800ff, 0.9);
    g.fillRect(cx - 12, cy - 32, 24, 8);
    // 目（紫に光る）
    g.fillStyle(0xcc00ff, 1);
    g.fillRect(cx - 8, cy - 30, 5, 4);
    g.fillRect(cx + 3,  cy - 30, 5, 4);
    // マントライン
    g.fillStyle(0x330066, 0.8);
    g.fillTriangle(cx - 16, cy - 22, cx - 24, cy + 24, cx - 16, cy + 24);
    g.fillTriangle(cx + 16, cy - 22, cx + 24, cy + 24, cx + 16, cy + 24);
    // エネルギーコア（胸）
    g.fillStyle(0x8800ff, 1);
    g.fillCircle(cx, cy - 4, 8);
    g.fillStyle(0xcc88ff, 0.8);
    g.fillCircle(cx, cy - 4, 4);
    // 武器（エネルギーランス）
    g.fillStyle(0x666688, 1);
    g.fillRect(cx + 18, cy - 28, 5, 46);
    g.fillStyle(0x8800ff, 0.8);
    g.fillTriangle(cx + 20, cy - 36, cx + 16, cy - 28, cx + 24, cy - 28);
    g.fillRect(cx + 19, cy - 28, 3, 4);
  }

  else if (id === 'dragonBoss') {
    // Ωエンジン（巨大機械コア）
    // 外殻
    g.fillStyle(darkColor, 0.9);
    g.fillCircle(cx, cy, 38);
    g.lineStyle(4, c, 0.8);
    g.strokeCircle(cx, cy, 38);
    // 回転リング（装飾）
    g.lineStyle(3, lightColor, 0.6);
    g.strokeCircle(cx, cy, 28);
    g.lineStyle(2, 0x44ffff, 0.5);
    g.strokeCircle(cx, cy, 18);
    // 中央コア
    g.fillStyle(c, 1);
    g.fillCircle(cx, cy, 14);
    g.fillStyle(lightColor, 0.9);
    g.fillCircle(cx, cy, 8);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(cx, cy, 4);
    // 砲門（周囲に配置）
    const angles = [0, 45, 90, 135, 180, 225, 270, 315];
    angles.forEach(deg => {
      const rad = (deg * Math.PI) / 180;
      const bx2 = cx + Math.cos(rad) * 28;
      const by2 = cy + Math.sin(rad) * 28;
      g.fillStyle(0x000000, 1);
      g.fillCircle(bx2, by2, 4);
      g.fillStyle(0x44ffff, 0.8);
      g.fillCircle(bx2, by2, 2);
    });
    // エネルギー放出ライン
    g.lineStyle(2, 0x44ffff, 0.4);
    for (let i = 0; i < 4; i++) {
      const rad = (i * 90 * Math.PI) / 180;
      g.lineBetween(
        cx + Math.cos(rad) * 14, cy + Math.sin(rad) * 14,
        cx + Math.cos(rad) * 38, cy + Math.sin(rad) * 38,
      );
    }
  }
}
