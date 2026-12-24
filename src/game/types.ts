/** 谜题与存档的共享类型定义 */

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface Clue {
  id: string;
  text: string;
}

export interface Puzzle {
  id: string;
  title: string;
  premise: string;
  difficulty: Difficulty;
  /** 线索按「正确顺序」书写，展示顺序由每日种子打乱 */
  clues: Clue[];
  correctOrder: string[];
  explanation: string;
}

/** 游戏阶段：启动 → 开始页 → 解题 → 结果 */
export type Phase = 'boot' | 'menu' | 'playing' | 'result' | 'error';

export interface StreakState {
  current: number;
  max: number;
  lastSolvedDate: string | null;
}

export interface DayRecord {
  puzzleId: string;
  issue: number;
  solved: boolean;
  attempts: number;
  usedHint: boolean;
  score: number;
  /** 每次提交一行，G = 位置正确，Y = 位置错误 */
  grids: string[];
  completedAt: number;
}

export interface SaveState {
  version: number;
  onboardingSeen: boolean;
  streak: StreakState;
  history: Record<string, DayRecord>;
  drafts: Record<string, string[]>;
}

/** 存档落在哪里：Web 预览用 localStorage，Reddit 用服务端 Redis */
export type StoreKind = 'local' | 'redis';

export type Mark = 'correct' | 'wrong';

export interface Feedback {
  clueId: string;
  mark: Mark;
  /** 提交时该线索所在的位置；位置变了标记就失效，避免实时反馈被用来试错 */
  index: number;
}

export interface DailyPuzzle {
  dateKey: string;
  issue: number;
  dayIndex: number;
  puzzle: Puzzle;
}
