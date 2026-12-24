import { Check, Copy, MessageCircle, Send, Share2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { copyText, postRedditComment } from '../lib/share';
import { Button } from './ui';

type ShareStatus = 'idle' | 'copied' | 'posted' | 'failed';
type StarterStatus = 'idle' | 'copied' | 'failed';

export function SharePanel({
  shareText,
  discussionText,
  redditMode,
}: {
  shareText: string;
  discussionText: string;
  /** 跑在 Reddit 里时优先发评论，失败再退回复制 */
  redditMode: boolean;
}) {
  const [status, setStatus] = useState<ShareStatus>('idle');
  const [starterStatus, setStarterStatus] = useState<StarterStatus>('idle');
  const timerRef = useRef<number | null>(null);
  const starterTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (starterTimerRef.current) window.clearTimeout(starterTimerRef.current);
    },
    [],
  );

  const resetLater = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setStatus('idle'), 2600);
  };

  const handleShare = async () => {
    if (redditMode && (await postRedditComment(shareText))) {
      setStatus('posted');
      resetLater();
      return;
    }
    const ok = await copyText(shareText);
    setStatus(ok ? 'copied' : 'failed');
    resetLater();
  };

  const handleStarter = async () => {
    const ok = await copyText(discussionText);
    setStarterStatus(ok ? 'copied' : 'failed');
    if (starterTimerRef.current) window.clearTimeout(starterTimerRef.current);
    starterTimerRef.current = window.setTimeout(() => setStarterStatus('idle'), 2600);
  };

  const shareLabel =
    status === 'posted'
      ? 'Posted to the thread'
      : status === 'copied'
        ? 'Copied to clipboard'
        : redditMode
          ? 'Post result to Reddit'
          : 'Share result';

  const ShareIcon = status === 'posted' || status === 'copied' ? Check : redditMode ? Send : Share2;

  return (
    <div className="space-y-2.5">
      <Button fullWidth size="lg" onClick={handleShare}>
        <ShareIcon size={18} aria-hidden="true" />
        {shareLabel}
      </Button>

      <Button fullWidth variant="secondary" onClick={handleStarter}>
        {starterStatus === 'copied' ? (
          <Check size={16} aria-hidden="true" />
        ) : (
          <MessageCircle size={16} aria-hidden="true" />
        )}
        {starterStatus === 'copied' ? 'Starter copied' : 'Copy discussion starter'}
      </Button>

      <p aria-live="polite" className="sr-only">
        {status === 'posted' ? 'Result posted as a comment.' : ''}
        {status === 'copied' ? 'Result copied to clipboard.' : ''}
        {status === 'failed' ? 'Copy failed. Use the text box below.' : ''}
      </p>

      {status === 'failed' ? (
        <div className="space-y-1.5 rounded-2xl border border-border bg-muted p-3">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
            <Copy size={13} aria-hidden="true" />
            Copying was blocked — select the text below
          </p>
          <textarea
            readOnly
            value={shareText}
            rows={5}
            aria-label="Shareable result text"
            onFocus={(event) => event.currentTarget.select()}
            className="w-full resize-none rounded-xl border border-border bg-card p-2.5 font-mono text-[11px] leading-relaxed text-foreground"
          />
        </div>
      ) : null}
    </div>
  );
}
