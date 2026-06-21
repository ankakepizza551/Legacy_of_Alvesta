// ゲーム全体で共有するデータ
export const TILE_SIZE = 32;
export const MAP_COLS = 20;
export const MAP_ROWS = 15;

// プレイヤー初期値
export const INITIAL_PLAYER = {
  name: '勇者',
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
  gold: 50,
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

// スキル定義
export const SKILLS = {
  fire: { name: 'ファイア', mpCost: 5, damage: 30, type: 'magic', description: '炎の魔法（単体）' },
  heal: { name: 'ヒール', mpCost: 8, heal: 40, type: 'heal', description: 'HPを回復する' },
  thunder: { name: 'サンダー', mpCost: 12, damage: 60, type: 'magic', description: '雷の魔法（単体）' },
  guard: { name: 'ガード', mpCost: 0, type: 'guard', description: '1ターン防御力アップ' },
};

// プレイヤーが最初から覚えているスキル
export const INITIAL_SKILLS = ['fire', 'heal'];

// スキル習得レベル
export const SKILL_LEARN = {
  3: 'thunder',
  6: 'guard',
};

// モンスター定義
export const MONSTERS = {
  slime: {
    id: 'slime',
    name: 'スライム',
    hp: 25, maxHp: 25,
    attack: 8, defense: 4, speed: 6,
    exp: 15, gold: 8,
    color: 0x44aaff,
    aiPattern: 'normal',
  },
  goblin: {
    id: 'goblin',
    name: 'ゴブリン',
    hp: 45, maxHp: 45,
    attack: 14, defense: 7, speed: 9,
    exp: 30, gold: 15,
    color: 0x44cc44,
    aiPattern: 'aggressive',
  },
  skeleton: {
    id: 'skeleton',
    name: 'スケルトン',
    hp: 60, maxHp: 60,
    attack: 18, defense: 10, speed: 7,
    exp: 50, gold: 25,
    color: 0xdddddd,
    aiPattern: 'normal',
  },
  wolf: {
    id: 'wolf',
    name: 'ウルフ',
    hp: 55, maxHp: 55,
    attack: 22, defense: 8, speed: 14,
    exp: 45, gold: 20,
    color: 0x886644,
    aiPattern: 'aggressive',
  },
  golem: {
    id: 'golem',
    name: 'ゴーレム',
    hp: 120, maxHp: 120,
    attack: 28, defense: 20, speed: 5,
    exp: 100, gold: 50,
    color: 0x888866,
    aiPattern: 'defensive',
  },
  darkKnight: {
    id: 'darkKnight',
    name: '暗黒騎士',
    hp: 180, maxHp: 180,
    attack: 40, defense: 28, speed: 12,
    exp: 200, gold: 100,
    color: 0x440044,
    aiPattern: 'aggressive',
  },
  dragonBoss: {
    id: 'dragonBoss',
    name: '邪悪な竜王',
    hp: 500, maxHp: 500,
    attack: 65, defense: 40, speed: 15,
    exp: 0, gold: 0,
    color: 0xff2200,
    aiPattern: 'boss',
    isBoss: true,
  },
};

// エリア別エンカウントモンスター
export const ENCOUNTER_TABLE = {
  field: ['slime', 'goblin', 'wolf'],
  forest: ['goblin', 'skeleton', 'wolf'],
  dungeon: ['skeleton', 'golem', 'darkKnight'],
};

// NPC会話データ
export const NPC_DIALOGUES = {
  elder: [
    '勇者よ、よく来た。',
    'この村は魔王の脅威に怯えている。',
    '北の森を抜けた先に魔王の城がある。',
    '旅の無事を祈っておるぞ。',
  ],
  innkeeper: [
    'いらっしゃい！宿屋へようこそ。',
    '50ゴールドでぐっすり眠れますよ。',
    '（Zキーで話しかけ、宿泊できます）',
  ],
  blacksmith: [
    'ここは武具屋だ。',
    '今は特に売るものがないが...',
    '旅で強くなって戻ってきてくれ！',
  ],
  townPerson1: [
    '北の森には強い魔物がいるらしいぞ。',
    '気をつけて行くんだぞ。',
  ],
  townPerson2: [
    'ゴールドを集めれば宿屋で回復できるよ。',
    'モンスターを倒すとゴールドが手に入るんだ。',
  ],
  townPerson3: [
    'スキルはバトル中に使えるよ！',
    'MP（青いゲージ）を使って魔法が使えるぞ。',
  ],
  guardPost: [
    'この先は危険だ。',
    '十分に準備してから進むがよい。',
  ],
};

// マップデータ（0=草地, 1=木, 2=水, 3=石畳, 4=建物壁, 5=砂, 6=ダンジョン床, 7=ダンジョン壁, 8=山）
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
  [1,0,0,2,2,0,0,1,1,1,1,1,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,1],
  [1,0,0,0,0,0,0,1,0,6,0,1,0,0,0,0,1,1,1,1],
  [1,0,0,0,0,0,0,1,1,1,1,1,0,0,0,0,1,0,0,1],
  [1,0,0,0,0,5,5,5,0,0,0,0,0,0,0,0,1,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

// NPC配置データ
export const NPC_DATA = [
  { id: 'elder',       x: 3, y: 3, sprite: 'npc_elder',   dialogue: 'oldan',       name: 'オルダン長老' },
  { id: 'innkeeper',   x: 3, y: 2, sprite: 'npc_inn',     dialogue: 'innkeeper',   name: 'ヘンリック', isInn: true },
  { id: 'blacksmith',  x: 4, y: 4, sprite: 'npc_smith',   dialogue: 'blacksmith',  name: 'マルク' },
  { id: 'lina',        x: 7, y: 6, sprite: 'npc_person',  dialogue: 'lina',        name: 'リナ' },
  { id: 'townPerson1', x: 8, y: 9, sprite: 'npc_person',  dialogue: 'townPerson1', name: '村人A' },
  { id: 'townPerson2', x: 13,y: 6, sprite: 'npc_person',  dialogue: 'townPerson2', name: '村人B' },
  { id: 'townPerson3', x: 9, y: 12,sprite: 'npc_person',  dialogue: 'townPerson3', name: '村人C' },
  { id: 'guardPost',   x: 16,y: 12,sprite: 'npc_guard',   dialogue: 'guardPost',   name: 'カルロ衛兵' },
];

// エンカウントゾーン（タイル種別 → エリア名）
export const ENCOUNTER_ZONES = {
  0: { area: 'field', rate: 0.04 },   // 草地
  5: { area: 'field', rate: 0.03 },   // 砂
  6: { area: 'dungeon', rate: 0.08 }, // ダンジョン床
};
