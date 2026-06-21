import { INITIAL_PLAYER, INITIAL_SKILLS } from './GameData.js';
import { INITIAL_FLAGS } from './StoryData.js';

const SAVE_KEY = 'rpg_save_data';

export function saveGame(player, skills, flags) {
  const data = {
    player: { ...player },
    skills: [...skills],
    flags: { ...flags },
    savedAt: new Date().toLocaleString('ja-JP'),
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  return data.savedAt;
}

export function loadGame() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    // 古いセーブデータにflagsがない場合は初期値を補填
    if (!data.flags) data.flags = { ...INITIAL_FLAGS };
    return data;
  } catch {
    return null;
  }
}

export function hasSaveData() {
  return localStorage.getItem(SAVE_KEY) !== null;
}

export function deleteSave() {
  localStorage.removeItem(SAVE_KEY);
}

export function getInitialState() {
  return {
    player: { ...INITIAL_PLAYER },
    skills: [...INITIAL_SKILLS],
    flags: { ...INITIAL_FLAGS },
  };
}
