import type { DailyPuzzle, Puzzle } from '../types';
import { PUZZLES } from './puzzles';

/** 期号起点：2026-11-01 为 No. 1 */
const EPOCH_UTC = Date.UTC(2026, 10, 1);

/** 本地日期 → YYYY-MM-DD */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** YYYY-MM-DD → 本地中午的 Date，避开时区和夏令时把日期推前或推后一天 */
export function parseDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

/**
 * 以本地年月日换算成「第几天」，用 UTC 差值避免夏令时造成的 23/25 小时误差。
 * 同一天在任何时区都得到同一个整数。
 */
export function toDayIndex(date: Date): number {
  const utc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((utc - EPOCH_UTC) / 86_400_000);
}

/** 校验谜题数据：correctOrder 必须是 clues 的一个排列，否则视为数据损坏 */
export function isPuzzleValid(puzzle: Puzzle): boolean {
  if (puzzle.clues.length < 3) return false;
  if (puzzle.correctOrder.length !== puzzle.clues.length) return false;
  const clueIds = new Set(puzzle.clues.map((clue) => clue.id));
  if (clueIds.size !== puzzle.clues.length) return false;
  const orderIds = new Set(puzzle.correctOrder);
  if (orderIds.size !== puzzle.correctOrder.length) return false;
  return puzzle.correctOrder.every((id) => clueIds.has(id));
}

/** 按日期确定性取题：同一天所有玩家拿到同一道题 */
export function getDailyPuzzle(date: Date = new Date()): DailyPuzzle {
  const dayIndex = toDayIndex(date);
  const total = PUZZLES.length;
  // 乘 7 再取模，让相邻两天的题目在题库里跳着走，而不是顺着数组排
  const index = (((dayIndex * 7 + 3) % total) + total) % total;
  const puzzle = PUZZLES[index];
  return {
    dateKey: toDateKey(date),
    issue: dayIndex + 1,
    dayIndex,
    puzzle,
  };
}

/** 展示用日期，例如 "24 November 2026" */
export function formatDisplayDate(date: Date): string {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
