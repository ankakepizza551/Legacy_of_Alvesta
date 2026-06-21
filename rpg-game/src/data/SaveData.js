// セーブ/ロード管理
import { INITIAL_PLAYER, INITIAL_SKILLS } from './GameData.js';

const SAVE_KEY = 'rpg_save_data';

export function saveGame(player, skills) {
  const data = {
    player: { ...player },
    skills: [...skills],
    savedAt: new Date().toLocaleString('ja-JP'),
  };
  localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  return data.savedAt;
}

export function loadGame() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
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
  };
}
