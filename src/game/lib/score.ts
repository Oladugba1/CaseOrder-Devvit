/** 计分规则：满分 100，第二次尝试 -20，使用提示 -15，两次未解出为 0 */

export const MAX_ATTEMPTS = 2;
export const BASE_SCORE = 100;
export const ATTEMPT_PENALTY = 20;
export const HINT_PENALTY = 15;

export function computeScore(attempts: number, usedHint: boolean, solved: boolean): number {
  if (!solved) return 0;
  const attemptPenalty = Math.max(0, attempts - 1) * ATTEMPT_PENALTY;
  const hintPenalty = usedHint ? HINT_PENALTY : 0;
  return Math.max(0, BASE_SCORE - attemptPenalty - hintPenalty);
}

/** 把得分拆成可读的明细，结果页用来解释分数怎么来的 */
export function describeScore(attempts: number, usedHint: boolean, solved: boolean): string[] {
  if (!solved) return ['No score — the order was not found in two tries.'];
  const lines = [`Base ${BASE_SCORE}`];
  if (attempts > 1) lines.push(`Second attempt −${(attempts - 1) * ATTEMPT_PENALTY}`);
  if (usedHint) lines.push(`Hint −${HINT_PENALTY}`);
  return lines;
}
