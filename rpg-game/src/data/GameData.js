// ゲーム全体で共有するデータ
export const TILE_SIZE = 32;
export const MAP_COLS = 20;
export const MAP_ROWS = 15;

// プレイヤー初期値
export const INITIAL_PLAYER = {
  name: 'リュウ',
  level: 1,
  hp: 50,
  maxHp: 50,
  mp: 20,
  maxMp: 20,
  attack: 12,
  defense: 8,
  speed: 10,
  exp: 0,
  nextExp: 100,
  gold: 80,      // 単位はクレジット
  x: 5,
  y: 7,
};

// レベルアップテーブル
export const LEVEL_TABLE = [
  { level: 1,  nextExp: 100,  hp: 50,  mp: 20,  attack: 12, defense: 8,  speed: 10 },
  { level: 2,  nextExp: 250,  hp: 65,  mp: 25,  attack: 15, defense: 10, speed: 11 },
  { level: 3,  nextExp: 500,  hp: 82,  mp: 32,  attack: 19, defense: 13, speed: 13 },
  { level: 4,  nextExp: 900,  hp: 102, mp: 40,  attack: 24, defense: 16, speed: 15 },
  { level: 5,  nextExp: 1500, hp: 126, mp: 50,  attack: 30, defense: 20, speed: 17 },
  { level: 6,  nextExp: 2400, hp: 155, mp: 62,  attack: 37, defense: 25, speed: 19 },
  { level: 7,  nextExp: 3700, hp: 188, mp: 76,  attack: 45, defense: 30, speed: 22 },
  { level: 8,  nextExp: 5500, hp: 226, mp: 92,  attack: 54, defense: 36, speed: 25 },
  { level: 9,  nextExp: 8000, hp: 270, mp: 110, attack: 65, defense: 43, speed: 28 },
  { level: 10, nextExp: 99999,hp: 320, mp: 130, attack: 78, defense: 52, speed: 32 },
];

// スキル定義（現代的な名前に変更）
export const SKILLS = {
  // 初期スキル
  stun:    { name: 'スタンショット', mpCost: 5,  damage: 30, type: 'magic',  description: '電撃を放ち機械系に特効（単体）' },
  repair:  { name: '応急処置',       mpCost: 8,  heal: 40,   type: 'heal',   description: '医療キットでHPを回復する' },
  // レベルアップ習得
  emp:     { name: 'EMPバースト',    mpCost: 12, damage: 65, type: 'magic',  description: '電磁パルスで周囲の機械を無効化（強）' },
  shield:  { name: 'フォースシールド', mpCost: 0, type: 'guard',             description: '次の攻撃ダメージを大幅カット' },
};

// プレイヤーが最初から覚えているスキル
export const INITIAL_SKILLS = ['stun', 'repair'];

// スキル習得レベル
export const SKILL_LEARN = {
  3: 'emp',
  6: 'shield',
};

// モンスター定義（機械文明廃墟テーマ）
export const MONSTERS = {
  // ─── 通常モンスター ───
  scoutDrone: {
    id: 'scoutDrone',
    name: 'スカウトドローン',
    hp: 25, maxHp: 25,
    attack: 7, defense: 3, speed: 12,
    exp: 15, gold: 10,
    color: 0x44aacc,
    aiPattern: 'normal',
    desc: '小型の偵察用飛行機械。弱いが素早い。',
  },
  guardBot: {
    id: 'guardBot',
    name: 'ガードボット',
    hp: 48, maxHp: 48,
    attack: 14, defense: 9, speed: 7,
    exp: 32, gold: 18,
    color: 0x558844,
    aiPattern: 'defensive',
    desc: '施設警備用の機械兵士。防御力が高い。',
  },
  machinaWolf: {
    id: 'machinaWolf',
    name: 'マキナウルフ',
    hp: 52, maxHp: 52,
    attack: 20, defense: 7, speed: 15,
    exp: 42, gold: 22,
    color: 0x886644,
    aiPattern: 'aggressive',
    desc: '狼型の機械生命体。高速で突進する。',
  },
  armoredUnit: {
    id: 'armoredUnit',
    name: 'アーマードユニット',
    hp: 75, maxHp: 75,
    attack: 22, defense: 16, speed: 6,
    exp: 65, gold: 35,
    color: 0x666688,
    aiPattern: 'defensive',
    desc: '重装甲の機械兵士。攻撃は鈍いが堅牢。',
  },
  // ─── 強敵 ───
  eliteGuard: {
    id: 'eliteGuard',
    name: 'エリートガード',
    hp: 100, maxHp: 100,
    attack: 30, defense: 20, speed: 10,
    exp: 90, gold: 50,
    color: 0x4444aa,
    aiPattern: 'aggressive',
    desc: '高性能な古代軍事ユニット。複合戦術を持つ。',
  },
  // ─── ボスクラス ───
  golem: {
    id: 'golem',
    name: 'マキナ・コロッサス',
    hp: 150, maxHp: 150,
    attack: 30, defense: 22, speed: 4,
    exp: 120, gold: 60,
    color: 0x888866,
    aiPattern: 'boss_sub',
    desc: '古代の巨大機械兵器。自律起動して施設を守護する。',
  },
  darkKnight: {
    id: 'darkKnight',
    name: 'ヴォルド（戦闘形態）',
    hp: 200, maxHp: 200,
    attack: 42, defense: 30, speed: 11,
    exp: 250, gold: 120,
    color: 0x220066,
    aiPattern: 'boss',
    desc: 'IRB局長が古代遺物の鎧を装備した最終形態。',
  },
  dragonBoss: {
    id: 'dragonBoss',
    name: 'Ωエンジン',
    hp: 500, maxHp: 500,
    attack: 70, defense: 45, speed: 12,
    exp: 0, gold: 0,
    color: 0x0044ff,
    aiPattern: 'boss',
    isBoss: true,
    desc: '100年前に完成した最終自律型兵器。自己進化・自己修復機能を持つ。',
  },
};

// エリア別エンカウントモンスター
export const ENCOUNTER_TABLE = {
  field:   ['scoutDrone', 'guardBot', 'machinaWolf'],
  forest:  ['guardBot', 'armoredUnit', 'machinaWolf'],
  dungeon: ['armoredUnit', 'eliteGuard', 'eliteGuard'],
};

// NPC配置データ
export const NPC_DATA = [
  { id: 'guildmaster', x: 3, y: 3, sprite: 'npc_elder',  dialogue: 'guildmaster', name: 'トバル（ギルドマスター）' },
  { id: 'innkeeper',   x: 3, y: 2, sprite: 'npc_inn',    dialogue: 'innkeeper',   name: 'ヘンリック', isInn: true },
  { id: 'blacksmith',  x: 4, y: 4, sprite: 'npc_smith',  dialogue: 'blacksmith',  name: 'パーツ屋のルド' },
  { id: 'celia',       x: 7, y: 6, sprite: 'npc_person', dialogue: 'celia',       name: 'セリア' },
  { id: 'haynt',       x: 8, y: 9, sprite: 'npc_guard',  dialogue: 'haynt',       name: 'ハイント' },
  { id: 'karla',       x: 13,y: 6, sprite: 'npc_person', dialogue: 'karla',       name: 'カルラ調査官' },
  { id: 'townPerson1', x: 9, y: 12,sprite: 'npc_person', dialogue: 'townPerson1', name: '市民' },
  { id: 'townPerson2', x: 12,y: 10,sprite: 'npc_person', dialogue: 'townPerson2', name: '元ハンター' },
  { id: 'townPerson3', x: 14,y: 12,sprite: 'npc_person', dialogue: 'townPerson3', name: '研究者' },
  { id: 'guardPost',   x: 16,y: 12,sprite: 'npc_guard',  dialogue: 'guardPost',   name: 'ゲート警備員' },
];

// エンカウントゾーン（タイル種別 → エリア名）
export const ENCOUNTER_ZONES = {
  0: { area: 'field',   rate: 0.04 },   // 道路・広場
  5: { area: 'field',   rate: 0.03 },   // 瓦礫
  6: { area: 'dungeon', rate: 0.08 },   // 遺跡内部
};

/**
 * マップデータ（現代都市×廃墟テーマ）
 *
 * タイル番号:
 *  0 = アスファルト/舗装道路（歩ける）
 *  1 = ビル壁/フェンス（歩けない）
 *  2 = 水/噴水（歩けない）
 *  3 = 石畳/広場（歩ける）
 *  4 = 建物内壁（歩けない）
 *  5 = 瓦礫/廃墟（歩ける・エンカウントあり）
 *  6 = 遺跡内部床（歩ける・エンカウント多）
 *  7 = 遺跡壁（歩けない）
 *  8 = 柱/機械装置（歩けない）
 */
export const MAP_DATA = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,3,3,3,3,3,1,0,0,0,0,0,0,1,1,0,0,0,0,1],
  [1,3,4,4,4,3,1,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,3,4,4,4,3,1,0,0,0,2,2,0,0,0,0,0,0,0,1],
  [1,3,4,4,4,3,0,0,0,0,2,2,0,0,0,8,8,0,0,1],
  [1,3,3,3,3,3,0,0,0,0,0,0,0,0,0,8,8,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,0,2,2,0,0,5,5,5,5,5,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,5,0,0,0,5,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,5,0,6,0,5,0,0,0,0,1,1,1,1],
  [1,0,0,0,0,0,0,5,5,5,5,5,0,0,0,0,1,0,0,1],
  [1,0,0,0,0,5,5,5,0,0,0,0,0,0,0,0,1,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];
