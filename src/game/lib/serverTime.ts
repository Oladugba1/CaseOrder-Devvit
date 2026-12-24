import { parseDateKey } from '../data/daily';

/** 今日日期与运行环境：优先问服务端，拿不到就用本地时间兜底 */

export interface TodayInfo {
  date: Date;
  /** 服务端接口可用，说明跑在 Devvit 里 */
  reddit: boolean;
}

function readDateKey(payload: unknown): string | null {
  if (typeof payload !== 'object' || payload === null) return null;
  const value = (payload as { dateKey?: unknown }).dateKey;
  if (typeof value !== 'string') return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

export async function resolveToday(): Promise<TodayInfo> {
  const forced = typeof window !== 'undefined' && window.__THREADLINE_ENV__ === 'reddit';

  try {
    const res = await fetch('/api/daily', { headers: { accept: 'application/json' } });
    const type = res.headers.get('content-type') ?? '';
    if (res.ok && type.includes('application/json')) {
      const payload: unknown = await res.json();
      const dateKey = readDateKey(payload);
      if (dateKey) return { date: parseDateKey(dateKey), reddit: true };
    }
  } catch {
    // 离线或非 Devvit 环境：走本地时间
  }

  return { date: new Date(), reddit: forced };
}
