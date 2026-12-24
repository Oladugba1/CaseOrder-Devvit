import type { StreakState } from '../types';

/** 在 YYYY-MM-DD 上加减天数，返回新的 YYYY-MM-DD */
export function shiftDateKey(key: string, deltaDays: number): string {
  const [y, m, d] = key.split('-').map(Number);
  const base = new Date(y, (m ?? 1) - 1, d ?? 1);
  base.setDate(base.getDate() + deltaDays);
  const yy = base.getFullYear();
  const mm = String(base.getMonth() + 1).padStart(2, '0');
  const dd = String(base.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

/**
 * 连胜只按「解出」计算：
 * - 昨天解出 → +1
 * - 今天已记过 → 不变
 * - 其他情况 → 从 1 重新开始
 * - 未解出 → 归零（最高纪录保留）
 */
export function nextStreak(streak: StreakState, todayKey: string, solved: boolean): StreakState {
  if (!solved) {
    return { current: 0, max: streak.max, lastSolvedDate: streak.lastSolvedDate };
  }
  if (streak.lastSolvedDate === todayKey) {
    return streak;
  }
  const continued = streak.lastSolvedDate === shiftDateKey(todayKey, -1);
  const current = continued ? streak.current + 1 : 1;
  return {
    current,
    max: Math.max(streak.max, current),
    lastSolvedDate: todayKey,
  };
}

/** 展示用：连胜在隔天未玩后应显示为 0 */
export function effectiveStreak(streak: StreakState, todayKey: string): number {
  if (!streak.lastSolvedDate) return 0;
  if (streak.lastSolvedDate === todayKey) return streak.current;
  if (streak.lastSolvedDate === shiftDateKey(todayKey, -1)) return streak.current;
  return 0;
}
