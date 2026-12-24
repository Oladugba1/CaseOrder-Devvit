import { Lightbulb, Send } from 'lucide-react';
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { ClueCard } from '../components/ClueCard';
import { TopBar } from '../components/Chrome';
import { Button } from '../components/ui';
import { MAX_ATTEMPTS } from '../lib/score';
import type { Theme } from '../lib/useTheme';
import type { GameAction, GameState } from '../state/gameReducer';
import type { Mark, Puzzle } from '../types';

export interface PuzzleScreenProps {
  puzzle: Puzzle;
  state: GameState;
  dispatch: (action: GameAction) => void;
  theme: Theme;
  onToggleTheme: () => void;
  onHelp: () => void;
  onHome: () => void;
}

export function PuzzleScreen({
  puzzle,
  state,
  dispatch,
  theme,
  onToggleTheme,
  onHelp,
  onHome,
}: PuzzleScreenProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const dragRef = useRef<{ id: string; pointerId: number } | null>(null);
  const orderRef = useRef(state.order);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  orderRef.current = state.order;

  const interactive = state.phase === 'playing' && !state.solved;
  const attemptsLeft = Math.max(0, MAX_ATTEMPTS - state.attempts);
  const orderIsCorrect = state.order.every((id, index) => id === puzzle.correctOrder[index]);

  const clueById = useMemo(
    () => new Map(puzzle.clues.map((clue) => [clue.id, clue])),
    [puzzle.clues],
  );

  /**
   * 标记只在「线索仍停在被判定时的位置」才显示。
   * 这样既保留了上一次提交的信息，又不会因为实时变色而变成试错工具。
   */
  const marks = useMemo(() => {
    const map = new Map<string, Mark>();
    if (!state.feedback) return map;
    for (const item of state.feedback) {
      if (state.order[item.index] === item.clueId) map.set(item.clueId, item.mark);
    }
    return map;
  }, [state.feedback, state.order]);

  const correctCount = useMemo(() => {
    let count = 0;
    for (const mark of marks.values()) if (mark === 'correct') count += 1;
    return count;
  }, [marks]);

  // 拖拽：监听挂在 window 上，避免列表重排时指针捕获被浏览器释放
  useEffect(() => {
    if (!draggingId) return;

    const handleMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      const list = listRef.current;
      if (!list) return;

      const cards = Array.from(list.querySelectorAll<HTMLElement>('[data-clue-id]'));
      if (cards.length === 0) return;

      const y = event.clientY;
      let target = -1;
      for (let i = 0; i < cards.length; i += 1) {
        const rect = cards[i].getBoundingClientRect();
        if (y >= rect.top && y <= rect.bottom) {
          target = i;
          break;
        }
      }
      if (target < 0) {
        let best = Number.POSITIVE_INFINITY;
        for (let i = 0; i < cards.length; i += 1) {
          const rect = cards[i].getBoundingClientRect();
          const distance = Math.abs(y - (rect.top + rect.height / 2));
          if (distance < best) {
            best = distance;
            target = i;
          }
        }
      }
      if (target < 0) return;

      const from = orderRef.current.indexOf(drag.id);
      if (from >= 0 && from !== target) {
        dispatch({ type: 'MOVE_CARD', from, to: target });
      }
    };

    const handleEnd = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || event.pointerId !== drag.pointerId) return;
      dragRef.current = null;
      setDraggingId(null);
    };

    // 指针移出窗口时 pointerup 可能收不到，失焦时兜底复位
    const handleAbort = () => {
      dragRef.current = null;
      setDraggingId(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    window.addEventListener('blur', handleAbort);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
      window.removeEventListener('blur', handleAbort);
    };
  }, [draggingId, dispatch]);

  const handleGripDown = (event: ReactPointerEvent<HTMLButtonElement>, id: string) => {
    if (!interactive || state.locked.includes(id)) return;
    event.preventDefault();
    dragRef.current = { id, pointerId: event.pointerId };
    setDraggingId(id);
  };

  return (
    <>
      <TopBar
        issue={state.issue}
        theme={theme}
        onToggleTheme={onToggleTheme}
        onHelp={onHelp}
        onHome={onHome}
      />

      <main className="flex flex-1 flex-col pb-2">
        <div className="pt-1">
          <span className="inline-flex items-center rounded-full border border-border bg-card px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            {puzzle.difficulty}
          </span>
          <h1 className="mt-3 font-display text-[clamp(1.55rem,6.6vw,2.05rem)] font-semibold leading-[1.12] tracking-tight text-balance">
            {puzzle.title}
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground text-pretty">
            {puzzle.premise}
          </p>
        </div>

        <div className="mt-5 flex items-baseline justify-between gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            First to last
          </p>
          <p className="whitespace-nowrap text-[11px] tabular-nums text-muted-foreground">
            {attemptsLeft} {attemptsLeft === 1 ? 'try' : 'tries'} left
          </p>
        </div>

        <ul ref={listRef} className="mt-2.5 space-y-2">
          {state.order.map((id, index) => {
            const clue = clueById.get(id);
            if (!clue) return null;
            return (
              <ClueCard
                key={id}
                clue={clue}
                index={index}
                total={state.order.length}
                mark={marks.get(id)}
                locked={state.locked.includes(id)}
                dragging={draggingId === id}
                interactive={interactive}
                onMoveUp={() => dispatch({ type: 'MOVE_CARD_BY', id, delta: -1 })}
                onMoveDown={() => dispatch({ type: 'MOVE_CARD_BY', id, delta: 1 })}
                onGripPointerDown={(event) => handleGripDown(event, id)}
              />
            );
          })}
        </ul>

        <p className="mt-2.5 text-center text-[11px] text-muted-foreground">
          Drag the grip to reorder, or use the arrows.
        </p>

        <div aria-live="polite" className="mt-3">
          {state.feedback && !state.solved ? (
            <p className="rounded-2xl border border-border bg-card px-3.5 py-2.5 text-xs leading-relaxed text-pretty">
              <span className="font-semibold tabular-nums">
                {correctCount} of {state.order.length} in place.
              </span>{' '}
              {attemptsLeft > 0
                ? `Rearrange the rest and submit again — ${attemptsLeft === 1 ? 'one try' : `${attemptsLeft} tries`} left.`
                : 'Revealing the answer…'}
            </p>
          ) : null}
          {state.usedHint ? (
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              Hint used — one clue is locked in place (−15 points).
            </p>
          ) : null}
        </div>
      </main>

      <div className="sticky bottom-0 z-20 -mx-4 mt-auto border-t border-border bg-background px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3">
        <div className="flex items-stretch gap-2">
          <Button
            variant="secondary"
            onClick={() => dispatch({ type: 'USE_HINT' })}
            disabled={!interactive || state.usedHint || orderIsCorrect}
            className="shrink-0 px-4"
            aria-label="Use a hint. Locks one clue in place and costs 15 points."
          >
            <Lightbulb size={16} aria-hidden="true" />
            Hint
          </Button>
          <Button fullWidth onClick={() => dispatch({ type: 'SUBMIT' })} disabled={!interactive}>
            <Send size={16} aria-hidden="true" />
            Submit order
          </Button>
        </div>
      </div>
    </>
  );
}
