import { ArrowRight, Flame, Trophy } from 'lucide-react';
import { TopBar } from '../components/Chrome';
import { Button } from '../components/ui';
import type { Theme } from '../lib/useTheme';

export interface StartScreenProps {
  issue: number;
  dateLabel: string;
  streak: number;
  maxStreak: number;
  completed: boolean;
  score: number;
  storageOk: boolean;
  theme: Theme;
  onToggleTheme: () => void;
  onHelp: () => void;
  onPlay: () => void;
}

export function StartScreen({
  issue,
  dateLabel,
  streak,
  maxStreak,
  completed,
  score,
  storageOk,
  theme,
  onToggleTheme,
  onHelp,
  onPlay,
}: StartScreenProps) {
  return (
    <>
      <TopBar issue={issue} theme={theme} onToggleTheme={onToggleTheme} onHelp={onHelp} />

      <main className="flex flex-1 flex-col justify-center py-6">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          No. {issue} · {dateLabel}
        </p>

        <h1 className="mt-3 font-display text-[clamp(2.5rem,13vw,3.5rem)] font-semibold uppercase leading-[0.9] tracking-[0.01em]">
          CaseOrder
        </h1>
        <p className="mt-2.5 font-display text-lg italic text-muted-foreground">
          Arrange the clues. Solve the mystery.
        </p>

        <div className="mt-6 h-px w-full bg-border" />

        <p className="mt-6 max-w-[36ch] text-[15px] leading-relaxed text-pretty">
          Arrange the clues in the right order to solve today&rsquo;s case. Each card is true on its
          own — only one sequence makes the whole thing click.
        </p>

        <div className="mt-6 flex items-center gap-3 rounded-card border border-border bg-card px-4 py-3">
          <span
            className={
              streak > 0
                ? 'flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent'
                : 'flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground'
            }
          >
            <Flame size={18} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold leading-tight">
              {streak > 0 ? `${streak} day streak` : 'No streak yet'}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
              {streak > 0 ? (
                <>
                  <Trophy size={11} aria-hidden="true" />
                  Best {maxStreak} {maxStreak === 1 ? 'day' : 'days'}
                </>
              ) : (
                'Solve today to start one'
              )}
            </p>
          </div>
        </div>

        {completed ? (
          <p className="mt-4 rounded-2xl bg-muted px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
            You&rsquo;ve already played today — scored{' '}
            <span className="font-semibold text-foreground tabular-nums">{score}/100</span>. A new
            mystery arrives at midnight.
          </p>
        ) : null}

        <Button size="lg" fullWidth className="mt-5" onClick={onPlay}>
          {completed ? "View today's result" : "Play today's mystery"}
          <ArrowRight size={18} aria-hidden="true" />
        </Button>

        <button
          type="button"
          onClick={onHelp}
          className="mt-2 min-h-[44px] w-full text-sm font-medium text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground"
        >
          How to play
        </button>

        {!storageOk ? (
          <p className="mt-3 rounded-xl border border-border bg-muted px-3 py-2 text-xs leading-relaxed text-muted-foreground">
            This browser is blocking local storage, so your streak won&rsquo;t carry over between
            visits.
          </p>
        ) : null}
      </main>

      <footer className="pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4">
        <p className="text-center text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          A new mystery at midnight
        </p>
      </footer>
    </>
  );
}
