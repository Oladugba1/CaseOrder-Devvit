/** 可复现的伪随机数：同一天所有玩家看到相同的初始顺序 */

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher–Yates 洗牌，使用注入的种子 */
export function seededShuffle<T>(items: readonly T[], seed: number): T[] {
  const rand = mulberry32(seed);
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

/**
 * 生成初始展示顺序：打乱后若恰好等于答案，则整体旋转一位，
 * 避免玩家一进来就已经排对。
 */
export function buildStartingOrder(ids: readonly string[], seed: number): string[] {
  const shuffled = seededShuffle(ids, seed);
  const isSolved = shuffled.every((id, i) => id === ids[i]);
  if (!isSolved) return shuffled;
  return [...shuffled.slice(1), shuffled[0]];
}
