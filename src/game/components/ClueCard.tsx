import { Check, ChevronDown, ChevronUp, GripVertical, Lock, X } from 'lucide-react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { cn } from '../lib/cn';
import type { Clue, Mark } from '../types';

export interface ClueCardProps {
  clue: Clue;
  index: number;
  total: number;
  mark?: Mark;
  locked: boolean;
  dragging: boolean;
  interactive: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onGripPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => void;
}

export function ClueCard({
  clue,
  index,
  total,
  mark,
  locked,
  dragging,
  interactive,
  onMoveUp,
  onMoveDown,
  onGripPointerDown,
}: ClueCardProps) {
  const canMoveUp = interactive && !locked && index > 0;
  const canMoveDown = interactive && !locked && index < total - 1;

  return (
    <li
      data-clue-id={clue.id}
      className={cn(
        'relative flex items-stretch gap-1 rounded-card border bg-card transition-[transform,box-shadow,border-color,background-color] duration-200',
        'border-border',
        mark === 'correct' && 'border-success bg-success-soft',
        mark === 'wrong' && 'border-danger bg-danger-soft',
        dragging && 'z-10 scale-[1.015] shadow-xl ring-2 ring-accent',
        !interactive && 'opacity-90',
      )}
    >
      {/* 拖拽手柄：只有这里 touch-none，卡片其余部分仍可滚动页面 */}
      <button
        type="button"
        disabled={!interactive || locked}
        aria-label={`Clue ${index + 1} of ${total}. Drag to reorder, or use the arrow buttons.`}
        onPointerDown={onGripPointerDown}
        className={cn(
          'flex w-11 shrink-0 touch-none items-center justify-center rounded-l-card text-muted-foreground/60 transition-colors',
          interactive && !locked && 'cursor-grab hover:bg-muted hover:text-foreground active:cursor-grabbing',
          dragging && 'cursor-grabbing text-accent',
          locked && 'text-success',
        )}
      >
        {locked ? <Lock size={16} aria-hidden="true" /> : <GripVertical size={18} aria-hidden="true" />}
      </button>

      {/* 序号 + 线索正文 */}
      <div className="flex min-w-0 flex-1 items-start gap-2 py-3 pr-1">
        <span
          aria-hidden="true"
          className={cn(
            'mt-[3px] w-4 shrink-0 text-center font-display text-xs font-semibold tabular-nums',
            mark === 'correct' ? 'text-success' : 'text-muted-foreground',
          )}
        >
          {index + 1}
        </span>
        <p className="min-w-0 text-[15px] leading-snug text-pretty">{clue.text}</p>
      </div>

      {/* 逐位判定图标：不只靠颜色传达对错 */}
      {mark ? (
        <span
          className={cn(
            'mt-3 flex size-5 shrink-0 items-center justify-center rounded-full',
            mark === 'correct' ? 'bg-success text-accent-foreground' : 'bg-danger text-accent-foreground',
          )}
          aria-hidden="true"
        >
          {mark === 'correct' ? <Check size={13} strokeWidth={3} /> : <X size={13} strokeWidth={3} />}
        </span>
      ) : null}

      {/* 无障碍上下移动 */}
      <div className="flex shrink-0 flex-col justify-center pr-1">
        <button
          type="button"
          disabled={!canMoveUp}
          onClick={onMoveUp}
          aria-label={`Move clue ${index + 1} up`}
          className="flex size-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-25"
        >
          <ChevronUp size={18} aria-hidden="true" />
        </button>
        <button
          type="button"
          disabled={!canMoveDown}
          onClick={onMoveDown}
          aria-label={`Move clue ${index + 1} down`}
          className="flex size-11 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-25"
        >
          <ChevronDown size={18} aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}
