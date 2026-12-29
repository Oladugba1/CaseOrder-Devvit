import type { IncomingMessage, ServerResponse } from 'node:http';
import { context, createServer, getServerPort, reddit, redis } from '@devvit/web/server';
/**
 * Threadline 的 Devvit 服务端。
 * 只做三件事：下发统一日期、按用户存取存档、把成绩发成帖子评论。
 * 判定与计分仍在客户端 reducer 里 —— 单人每日谜题没有排行榜，先不引入服务端判定。
 */

const SAVE_PREFIX = 'threadline:save:';
/** 只保留最近 90 天，避免 Redis 单值无限增长 */
const HISTORY_LIMIT = 90;
const MAX_BODY = 512_000;

type Json = Record<string, unknown>;

function sendJson(res: ServerResponse, status: number, body: Json): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(payload),
  });
  res.end(payload);
}

function readJson(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk: Buffer) => {
      if (raw.length < MAX_BODY) raw += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve(null);
      }
    });
    req.on('error', () => resolve(null));
  });
}

/** 存档按用户隔离；未登录时退回 LOID，保证同一设备仍能续上进度 */
function saveKey(): string {
  const owner = context.userId ?? context.loid ?? 'anon';
  return `${SAVE_PREFIX}${owner}`;
}

function pruneHistory(save: Json): Json {
  const history = save.history;
  if (typeof history !== 'object' || history === null) return save;
  const keys = Object.keys(history).sort();
  if (keys.length <= HISTORY_LIMIT) return save;
  const kept: Json = {};
  for (const key of keys.slice(-HISTORY_LIMIT)) {
    kept[key] = (history as Json)[key];
  }
  return { ...save, history: kept };
}

function utcDateKey(now: Date): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const path = url.pathname;

  // 统一日期：所有人同一天拿到同一道题，改手机时间也刷不出未来谜题
  if (path === '/api/daily' && req.method === 'GET') {
    const now = new Date();
    sendJson(res, 200, { dateKey: utcDateKey(now), serverTime: now.getTime() });
    return;
  }

  if (path === '/api/save' && req.method === 'GET') {
    const raw = await redis.get(saveKey());
    if (!raw) {
      sendJson(res, 200, { save: null });
      return;
    }
    try {
      sendJson(res, 200, { save: JSON.parse(raw) });
    } catch {
      sendJson(res, 200, { save: null });
    }
    return;
  }

  if (path === '/api/save' && req.method === 'POST') {
    const body = await readJson(req);
    if (typeof body !== 'object' || body === null) {
      sendJson(res, 400, { ok: false });
      return;
    }
    await redis.set(saveKey(), JSON.stringify(pruneHistory(body as Json)));
    sendJson(res, 200, { ok: true });
    return;
  }

  // 把无剧透成绩发到当天帖子下面，直接带动讨论
  if (path === '/api/comment' && req.method === 'POST') {
    const body = await readJson(req);
    const text = typeof body === 'object' && body !== null ? (body as Json).text : null;
    if (typeof text !== 'string' || text.trim().length === 0) {
      sendJson(res, 400, { ok: false, reason: 'empty' });
      return;
    }
    if (!context.postId) {
      sendJson(res, 400, { ok: false, reason: 'no-post' });
      return;
    }
    try {
      await reddit.submitComment({
        id: context.postId,
        text: text.slice(0, 9000),
        runAs: 'USER',
      });
      sendJson(res, 200, { ok: true });
    } catch {
      sendJson(res, 502, { ok: false, reason: 'submit-failed' });
    }
    return;
  }

  if (path === '/internal/menu/launch' && req.method === 'POST') {
    await readJson(req);
    try {
      if (!context.subredditName) {
        sendJson(res, 200, {
          showToast: { text: 'Could not identify this community.', appearance: 'error' }
        });
        return;
      }

      const post = await reddit.submitCustomPost({
        subredditName: context.subredditName,
        title: 'CaseOrder - Mystery Challenge',
        entry: 'default',
      });

      sendJson(res, 200, { navigateTo: post });
    } catch {
      sendJson(res, 200, {
        showToast: { text: 'Could not launch CaseOrder. Please try again.', appearance: 'error' }
      });
    }
    return;
  }

  sendJson(res, 404, { ok: false });
}).listen(getServerPort());
