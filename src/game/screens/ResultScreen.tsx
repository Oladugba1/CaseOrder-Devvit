import { ArrowLeft, Check, Flame, MessageCircle, Trophy, X } from 'lucide-react';
import { useMemo } from 'react';
import { TopBar } from '../components/Chrome';
import { SharePanel } from '../components/SharePanel';
import { Button, SectionLabel, StatPill } from '../components/ui';
import { describeScore } from '../lib/score';
import { buildDiscussionStarter, buildShareText } from '../lib/share';
import type { Theme } from '../lib/useTheme';
import type { DayRecord, Puzzle, StreakState } from '../types';

export interface ResultScreenProps {
  puzzle: Puzzle;
  record: DayRecord;
  streak: StreakState;
  playerOrder: string[];
  /** 跑在 Reddit 里时，分享优先发评论而不是复制 */
  redditMode: boolean;
  theme: Theme;
  onToggleTheme: () => void;
  onHelp: () => void;
  onHome: () => void;
}

export function ResultScreen({
  puzzle,
  record,
  streak,
  playerOrder,
  redditMode,
  theme,
  onToggleTheme,
  onHelp,
  onHome,
}: ResultScreenProps) {
  const clueById = useMemo(
    () => new Map(puzzle.clues.map((clue) => [clue.id, clue])),
    [puzzle.clues],
  );

  const shareText = useMemo(() => buildShareText(record, streak.current), [record, streak.current]);

  const discussionText = useMemo(() => {
    const texts = playerOrder
      .map((id) => clueById.get(id)?.text)
      .filter((text): text is string => Boolean(text));
    return buildDiscussionStarter(record.issue, puzzle.title, texts);
  }, [playerOrder, clueById, record.issue, puzzle.title]);

  const breakdown = describeScore(record.attempts, record.usedHint, record.solved);

  return (
    <>
      <TopBar
        issue={record.issue}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onHelp={onHelp}
        onHome={onHome}
      />

      <main className="flex flex-1 flex-col pb-4">
        <div className="pt-1">
          <span
            className={
              record.solved
                ? 'inline-flex animate-settle items-center gap-1.5 rounded-full bg-success-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-success'
                : 'inline-flex items-center gap-1.5 rounded-full bg-danger-soft px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-danger'
            }
          >
            {record.solved ? (
              <Check size={12} strokeWidth={3} aria-hidden="true" />
            ) : (
              <X size={12} strokeWidth={3} aria-hidden="true" />
            )}
            {record.solved ? 'Solved' : 'Not quite'}
          </span>

          <h1 className="mt-3 font-display text-[clamp(1.55rem,6.6vw,2.05rem)] font-semibold leading-[1.12] tracking-tight text-balance">
            {puzzle.title}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground text-pretty">
            {record.solved
              ? 'You found the thread. Here is the order that holds it together.'
              : 'The order was hiding in plain sight. Here is how it runs.'}
          </p>
        </div>

        <div className="mt-5 flex gap-2">
          <StatPill
            label="Score"
            value={`${record.score}`}
            emphasis={record.solved}
            icon={<Trophy size={10} aria-hidden="true" />}
          />
          <StatPill label="Tries" value={`${record.attempts}/2`} />
          <StatPill
            label="Streak"
            value={`${streak.current}`}
            icon={<Flame size={10} aria-hidden="true" />}
          />
        </div>

        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          {breakdown.join(' · ')}
          {streak.max > 0 ? ` · Best streak ${streak.max}` : ''}
        </p>

        <section className="mt-6">
          <SectionLabel>The order</SectionLabel>
          <ol className="mt-2.5 space-y-2">
            {puzzle.correctOrder.map((id, index) => {
              const clue = clueById.get(id);
              if (!clue) return null;
              return (
                <li
                  key={id}
                  className="flex animate-rise-in gap-3 rounded-2xl border border-border bg-card px-3.5 py-2.5"
                  style={{ animationDelay: `${index * 55}ms` }}
                >
                  <span
                    aria-hidden="true"
                    className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success-soft font-display text-[11px] font-bold tabular-nums text-success"
                  >
                    {index + 1}
                  </span>
                  <p className="min-w-0 text-sm leading-snug text-pretty">{clue.text}</p>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="mt-6">
          <SectionLabel>Why it works</SectionLabel>
          <p className="mt-2 rounded-card border border-border bg-card px-4 py-3.5 text-sm leading-relaxed text-pretty">
            {puzzle.explanation}
          </p>
        </section>

        <div className="mt-6">
          <SharePanel
            shareText={shareText}
            discussionText={discussionText}
            redditMode={redditMode}
          />
        </div>

        <div className="mt-4 rounded-card border border-border bg-card p-4">
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            <MessageCircle size={13} aria-hidden="true" />
            Take it to the thread
          </p>
          <p className="mt-2 text-sm leading-relaxed text-pretty">
            The order is the answer, but the argument is the fun. Post your reasoning and see how
            others read the same clues.
          </p>
        </div>

        <Button variant="ghost" fullWidth className="mt-4" onClick={onHome}>
          <ArrowLeft size={16} aria-hidden="true" />
          Back to start
        </Button>
      </main>
    </>
  );
}
