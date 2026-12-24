import type { DayRecord } from '../types';

const CORRECT_SQUARE = '🟩';
const WRONG_SQUARE = '🟨';

function gridToEmoji(grid: string): string {
  return grid
    .split('')
    .map((mark) => (mark === 'G' ? CORRECT_SQUARE : WRONG_SQUARE))
    .join('');
}

/** 无剧透分享文本：只有期号、方块网格和成绩，不含任何线索文字 */
export function buildShareText(record: DayRecord, streakCurrent: number): string {
  const grid = record.grids.map(gridToEmoji).join('\n');
  const lines = [
    `CASEORDER No. ${record.issue}`,
    grid,
    `Score ${record.score}/100 · ${record.attempts}/2 attempts · Streak ${streakCurrent}`,
    '',
    "Can you crack today's case?",
  ];
  return lines.join('\n');
}

/** 讨论引导语：把玩家自己的读法摊开，邀请别人比较 */
export function buildDiscussionStarter(
  issue: number,
  title: string,
  orderedClueTexts: string[],
): string {
  const read = orderedClueTexts.map((text, i) => `${i + 1}. ${text}`).join(' ');
  return `CASEORDER No. ${issue} — "${title}". My read: ${read} Where did you land?`;
}

/** 复制到剪贴板，失败时返回 false 让界面降级为手动复制 */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 继续走降级路径
  }

  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-1000px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/**
 * 把成绩发到当天帖子下面。
 * 失败时返回 false，由界面退回复制到剪贴板，不让玩家卡在分享这一步。
 */
export async function postRedditComment(text: string): Promise<boolean> {
  try {
    const res = await fetch('/api/comment', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
