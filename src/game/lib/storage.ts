import type { SaveState } from '../types';

const SAVE_KEY = 'game:threadline:v1';
export const SAVE_VERSION = 1;

export function createEmptySave(): SaveState {
  return {
    version: SAVE_VERSION,
    onboardingSeen: false,
    streak: { current: 0, max: 0, lastSolvedDate: null },
    history: {},
    drafts: {},
  };
}

/** 无痕模式等场景下 localStorage 可能直接抛错，先探测一次 */
export function isStorageAvailable(): boolean {
  try {
    const probe = '__threadline_probe__';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    return true;
  } catch {
    return false;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * 把任意来源的存档数据收敛成合法结构。
 * localStorage 和 Redis 共用这一套校验，避免两边规则漂移。
 */
export function normalizeSave(value: unknown): SaveState | null {
  if (!isRecord(value) || value.version !== SAVE_VERSION) return null;

  const streakRaw = isRecord(value.streak) ? value.streak : {};
  const current = typeof streakRaw.current === 'number' ? streakRaw.current : 0;
  const max = typeof streakRaw.max === 'number' ? streakRaw.max : 0;
  const lastSolvedDate =
    typeof streakRaw.lastSolvedDate === 'string' ? streakRaw.lastSolvedDate : null;

  return {
    version: SAVE_VERSION,
    onboardingSeen: value.onboardingSeen === true,
    streak: { current, max, lastSolvedDate },
    history: isRecord(value.history) ? (value.history as SaveState['history']) : {},
    drafts: isRecord(value.drafts) ? (value.drafts as SaveState['drafts']) : {},
  };
}

/** 读取存档；任何字段不合法都退回默认值，避免旧数据把游戏卡死 */
export function loadSave(): SaveState {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(SAVE_KEY);
  } catch {
    return createEmptySave();
  }
  if (!raw) return createEmptySave();

  try {
    return normalizeSave(JSON.parse(raw)) ?? createEmptySave();
  } catch {
    return createEmptySave();
  }
}

/** 写入存档；失败时返回 false，由界面提示「进度可能无法保存」 */
export function persistSave(save: SaveState): boolean {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}
