import { buildStartingOrder } from '../lib/shuffle';
import { computeScore, MAX_ATTEMPTS } from '../lib/score';
import { nextStreak } from '../lib/streak';
import type {
  DailyPuzzle,
  DayRecord,
  Feedback,
  Phase,
  Puzzle,
  SaveState,
  StoreKind,
  StreakState,
} from '../types';

export interface GameState {
  phase: Phase;
  error: string | null;
  today: string;
  issue: number;
  puzzle: Puzzle | null;
  /** 当前排列（线索 id 数组） */
  order: string[];
  /** 被提示锁定的线索，不能再移动 */
  locked: string[];
  attempts: number;
  usedHint: boolean;
  /** 上一次提交的逐位判定；线索离开被判定时的位置后标记自动失效 */
  feedback: Feedback[] | null;
  /** 每次提交一行，G = 位置正确，Y = 位置错误 */
  grids: string[];
  solved: boolean;
  score: number;
  streak: StreakState;
  history: Record<string, DayRecord>;
  drafts: Record<string, string[]>;
  record: DayRecord | null;
  onboardingSeen: boolean;
  onboardingOpen: boolean;
  storageOk: boolean;
  /** 存档落在哪里，决定结果页给「发到 Reddit」还是「复制」 */
  storeKind: StoreKind;
  /** 错误提交计数，用于触发抖动动画 */
  wrongPulse: number;
  /** 成功提交计数，用于触发揭晓动画 */
  solvedPulse: number;
}

export type GameAction =
  | {
      type: 'BOOT_OK';
      save: SaveState;
      daily: DailyPuzzle;
      storageOk: boolean;
      storeKind: StoreKind;
    }
  | { type: 'BOOT_ERROR'; message: string }
  | { type: 'START_PLAY' }
  | { type: 'GO_MENU' }
  | { type: 'MOVE_CARD'; from: number; to: number }
  | { type: 'MOVE_CARD_BY'; id: string; delta: number }
  | { type: 'USE_HINT' }
  | { type: 'SUBMIT' }
  | { type: 'OPEN_ONBOARDING' }
  | { type: 'CLOSE_ONBOARDING' };

export function createInitialState(): GameState {
  return {
    phase: 'boot',
    error: null,
    today: '',
    issue: 0,
    puzzle: null,
    order: [],
    locked: [],
    attempts: 0,
    usedHint: false,
    feedback: null,
    grids: [],
    solved: false,
    score: 0,
    streak: { current: 0, max: 0, lastSolvedDate: null },
    history: {},
    drafts: {},
    record: null,
    onboardingSeen: false,
    onboardingOpen: false,
    storageOk: true,
    storeKind: 'local',
    wrongPulse: 0,
    solvedPulse: 0,
  };
}

/** 判断 order 是否是 ids 的一个排列（用于校验草稿是否仍然有效） */
function isPermutation(order: string[], ids: string[]): boolean {
  if (order.length !== ids.length) return false;
  const set = new Set(order);
  if (set.size !== ids.length) return false;
  return ids.every((id) => set.has(id));
}

/** 移动一张卡：锁定卡既不能被移动，也不能被顶掉 */
function moveCard(state: GameState, from: number, to: number): GameState {
  if (state.phase !== 'playing' || state.solved) return state;
  if (from === to) return state;
  const size = state.order.length;
  if (from < 0 || to < 0 || from >= size || to >= size) return state;

  const movingId = state.order[from];
  const targetId = state.order[to];
  if (state.locked.includes(movingId) || state.locked.includes(targetId)) return state;

  const next = state.order.slice();
  next.splice(from, 1);
  next.splice(to, 0, movingId);

  return {
    ...state,
    order: next,
    drafts: { [state.today]: next },
  };
}

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'BOOT_OK': {
      const { save, daily, storageOk, storeKind } = action;
      const { puzzle, dateKey, issue, dayIndex } = daily;
      const clueIds = puzzle.clues.map((clue) => clue.id);
      const record = save.history[dateKey] ?? null;

      if (record) {
        return {
          ...state,
          phase: 'menu',
          error: null,
          today: dateKey,
          issue,
          puzzle,
          order: puzzle.correctOrder.slice(),
          locked: clueIds.slice(),
          attempts: record.attempts,
          usedHint: record.usedHint,
          feedback: null,
          grids: record.grids.slice(),
          solved: record.solved,
          score: record.score,
          streak: save.streak,
          history: save.history,
          drafts: save.drafts,
          record,
          onboardingSeen: save.onboardingSeen,
          onboardingOpen: !save.onboardingSeen,
          storageOk,
          storeKind,
        };
      }

      const draft = save.drafts[dateKey];
      const order =
        draft && isPermutation(draft, clueIds)
          ? draft.slice()
          : buildStartingOrder(clueIds, dayIndex);

      return {
        ...state,
        phase: 'menu',
        error: null,
        today: dateKey,
        issue,
        puzzle,
        order,
        locked: [],
        attempts: 0,
        usedHint: false,
        feedback: null,
        grids: [],
        solved: false,
        score: 0,
        streak: save.streak,
        history: save.history,
        drafts: save.drafts,
        record: null,
        onboardingSeen: save.onboardingSeen,
        onboardingOpen: !save.onboardingSeen,
        storageOk,
        storeKind,
      };
    }

    case 'BOOT_ERROR':
      return { ...state, phase: 'error', error: action.message };

    case 'START_PLAY':
      if (state.phase !== 'menu') return state;
      return { ...state, phase: state.record ? 'result' : 'playing' };

    case 'GO_MENU':
      return { ...state, phase: 'menu' };

    case 'MOVE_CARD':
      return moveCard(state, action.from, action.to);

    case 'MOVE_CARD_BY': {
      const from = state.order.indexOf(action.id);
      if (from < 0) return state;
      return moveCard(state, from, from + action.delta);
    }

    case 'USE_HINT': {
      if (state.phase !== 'playing' || !state.puzzle || state.solved || state.usedHint) {
        return state;
      }
      const correct = state.puzzle.correctOrder;

      // 选一张未锁定、且离正确位置最远的线索
      let bestId: string | null = null;
      let bestDistance = 0;
      state.order.forEach((id, index) => {
        if (state.locked.includes(id)) return;
        const distance = Math.abs(correct.indexOf(id) - index);
        if (distance > bestDistance) {
          bestDistance = distance;
          bestId = id;
        }
      });
      if (!bestId) return state;

      const targetIndex = correct.indexOf(bestId);
      const without = state.order.filter((id) => id !== bestId);
      const nextOrder = [...without.slice(0, targetIndex), bestId, ...without.slice(targetIndex)];

      return {
        ...state,
        order: nextOrder,
        locked: [...state.locked, bestId],
        usedHint: true,
        drafts: { [state.today]: nextOrder },
      };
    }

    case 'SUBMIT': {
      if (state.phase !== 'playing' || !state.puzzle || state.solved) return state;

      const correct = state.puzzle.correctOrder;
      const attempts = state.attempts + 1;
      const feedback: Feedback[] = state.order.map((clueId, index) => ({
        clueId,
        mark: clueId === correct[index] ? 'correct' : 'wrong',
        index,
      }));
      const allCorrect = feedback.every((item) => item.mark === 'correct');
      const grid = feedback.map((item) => (item.mark === 'correct' ? 'G' : 'Y')).join('');
      const grids = [...state.grids, grid];
      const outOfAttempts = !allCorrect && attempts >= MAX_ATTEMPTS;

      // 还有机会：留在解题页，只给逐位反馈
      if (!allCorrect && !outOfAttempts) {
        return {
          ...state,
          attempts,
          feedback,
          grids,
          wrongPulse: state.wrongPulse + 1,
        };
      }

      const score = computeScore(attempts, state.usedHint, allCorrect);
      const streak = nextStreak(state.streak, state.today, allCorrect);
      const record: DayRecord = {
        puzzleId: state.puzzle.id,
        issue: state.issue,
        solved: allCorrect,
        attempts,
        usedHint: state.usedHint,
        score,
        grids,
        completedAt: Date.now(),
      };

      return {
        ...state,
        phase: 'result',
        attempts,
        feedback,
        grids,
        solved: allCorrect,
        score,
        streak,
        record,
        history: { ...state.history, [state.today]: record },
        drafts: {},
        wrongPulse: allCorrect ? state.wrongPulse : state.wrongPulse + 1,
        solvedPulse: allCorrect ? state.solvedPulse + 1 : state.solvedPulse,
      };
    }

    case 'OPEN_ONBOARDING':
      return { ...state, onboardingOpen: true };

    case 'CLOSE_ONBOARDING':
      return { ...state, onboardingOpen: false, onboardingSeen: true };

    default:
      return state;
  }
}
