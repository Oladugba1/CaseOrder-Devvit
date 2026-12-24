import type { SaveState, StoreKind } from '../types';
import { isStorageAvailable, loadSave, normalizeSave, persistSave } from './storage';

/**
 * 存档读写抽象。
 * Web 预览走 localStorage，Reddit 走服务端 Redis —— 玩法代码只认这个接口，
 * 以后换存储不用碰 reducer 和界面。
 */
export type LoadResult =
  | { ok: true; save: SaveState | null }
  | { ok: false };

export interface SaveStore {
  readonly kind: StoreKind;
  /**
   * ok=false 表示「读不到」，不是「没有存档」。
   * 这两种情况必须分开：读失败时若当成新玩家，随后的写回会把真实进度覆盖掉。
   */
  load(): Promise<LoadResult>;
  save(save: SaveState): Promise<boolean>;
}

/** Web 预览：沿用原有 localStorage 实现，行为与移植前完全一致 */
const localStore: SaveStore = {
  kind: 'local',
  async load() {
    if (!isStorageAvailable()) return { ok: false };
    return { ok: true, save: loadSave() };
  },
  async save(save) {
    return persistSave(save);
  },
};

/** Reddit：存档放在服务端 Redis，按 Reddit 用户隔离 */
const redisStore: SaveStore = {
  kind: 'redis',
  async load() {
    try {
      const res = await fetch('/api/save', { headers: { accept: 'application/json' } });
      if (!res.ok) return { ok: false };
      const payload: unknown = await res.json();
      if (typeof payload !== 'object' || payload === null) return { ok: false };
      return { ok: true, save: normalizeSave((payload as { save?: unknown }).save) };
    } catch {
      return { ok: false };
    }
  },
  async save(save) {
    try {
      const res = await fetch('/api/save', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(save),
      });
      return res.ok;
    } catch {
      return false;
    }
  },
};

let active: SaveStore | null = null;

/** 由启动流程决定用哪个实现；重复调用返回同一个实例 */
export function createSaveStore(reddit: boolean): SaveStore {
  if (!active) active = reddit ? redisStore : localStore;
  return active;
}

/** 启动完成后同步取用；未初始化时退回本地，保证界面不会因为存储层卡住 */
export function getSaveStore(): SaveStore {
  return active ?? localStore;
}
