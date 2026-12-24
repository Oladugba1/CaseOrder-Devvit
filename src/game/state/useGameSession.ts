import { useEffect, useReducer } from 'react';
import { getDailyPuzzle, isPuzzleValid } from '../data/daily';
import { createSaveStore, getSaveStore } from '../lib/saveStore';
import { resolveToday } from '../lib/serverTime';
import { createEmptySave, SAVE_VERSION } from '../lib/storage';
import type { SaveState } from '../types';
import { createInitialState, gameReducer, type GameAction, type GameState } from './gameReducer';

export interface GameSession {
  state: GameState;
  dispatch: (action: GameAction) => void;
}

/**
 * 会话入口：启动时先确定运行环境 → 取统一日期 → 读存档 → 计算今日谜题。
 * 之后每次状态变化都写回当前存储（Web 用 localStorage，Reddit 用 Redis）。
 * 所有规则都在 reducer 里，界面只负责派发动作。
 */
export function useGameSession(): GameSession {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const today = await resolveToday();
      const store = createSaveStore(today.reddit);
      const loaded = await store.load();
      const save = loaded.ok ? (loaded.save ?? createEmptySave()) : createEmptySave();
      if (cancelled) return;

      const daily = getDailyPuzzle(today.date);
      if (!isPuzzleValid(daily.puzzle)) {
        dispatch({
          type: 'BOOT_ERROR',
          message: "Today's puzzle could not be loaded. Please try again in a moment.",
        });
        return;
      }

      dispatch({
        type: 'BOOT_OK',
        save,
        daily,
        // 读不到存档时标记为不可靠：界面会提示，同时停止写回，避免覆盖真实进度
        storageOk: loaded.ok,
        storeKind: store.kind,
      });
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (state.phase === 'boot' || state.phase === 'error') return;
    // 存档读失败时不要写回，否则会用空存档覆盖掉真实进度
    if (!state.storageOk) return;
    const save: SaveState = {
      version: SAVE_VERSION,
      onboardingSeen: state.onboardingSeen,
      streak: state.streak,
      history: state.history,
      drafts: state.drafts,
    };
    void getSaveStore().save(save);
  }, [
    state.phase,
    state.storageOk,
    state.onboardingSeen,
    state.streak,
    state.history,
    state.drafts,
  ]);

  return { state, dispatch };
}
