import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '../lib/cn';

/* ── Button ─────────────────────────────────────────────────────────────── */

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-accent-foreground shadow-sm hover:brightness-[0.94] active:brightness-[0.88]',
  secondary:
    'bg-card text-foreground border border-border hover:bg-muted active:bg-muted/80',
  ghost: 'text-muted-foreground hover:text-foreground hover:bg-muted active:bg-muted/80',
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  md: 'min-h-[44px] px-5 text-sm',
  lg: 'min-h-[52px] px-6 text-base',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex select-none items-center justify-center gap-2 rounded-full font-semibold tracking-tight transition-[filter,background-color,color,border-color] duration-150 disabled:pointer-events-none disabled:opacity-40',
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    />
  );
}

/* ── Surface ────────────────────────────────────────────────────────────── */

export function Surface({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn('rounded-card border border-border bg-card', className)}>{children}</div>
  );
}

/* ── Small label ────────────────────────────────────────────────────────── */

export function SectionLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        'text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground',
        className,
      )}
    >
      {children}
    </p>
  );
}

/* ── Stat pill ──────────────────────────────────────────────────────────── */

export function StatPill({
  label,
  value,
  icon,
  emphasis = false,
}: {
  label: string;
  value: string;
  icon?: ReactNode;
  emphasis?: boolean;
}) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-1 flex-col gap-0.5 rounded-2xl border px-3 py-2.5',
        emphasis ? 'border-accent/40 bg-accent-soft' : 'border-border bg-card',
      )}
    >
      <span className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        {icon}
        {label}
      </span>
      <span className="truncate font-display text-lg font-semibold leading-tight tabular-nums">
        {value}
      </span>
    </div>
  );
}

/* ── Empty / error state ────────────────────────────────────────────────── */

export function EmptyState({
  icon,
  title,
  message,
  action,
}: {
  icon: ReactNode;
  title: string;
  message: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-border bg-card/60 px-6 py-10 text-center">
      <div className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
        {icon}
      </div>
      <div className="space-y-1">
        <p className="font-display text-lg font-semibold">{title}</p>
        <p className="mx-auto max-w-[34ch] text-sm leading-relaxed text-muted-foreground text-pretty">
          {message}
        </p>
      </div>
      {action}
    </div>
  );
}

/* ── Dialog ─────────────────────────────────────────────────────────────── */

export interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function Dialog({ open, onClose, title, description, children, footer }: DialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  const titleId = useId();
  const descriptionId = useId();

  closeRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRef.current();
    };
    window.addEventListener('keydown', handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.focus();
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 animate-fade-in bg-foreground/45 backdrop-blur-[2px]"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className="relative z-10 max-h-[88dvh] w-full max-w-md animate-rise-in overflow-y-auto overscroll-contain rounded-t-[1.75rem] border border-border bg-card px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] pt-5 shadow-2xl outline-none sm:rounded-card sm:pb-5"
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-border sm:hidden" />
        <h2 id={titleId} className="font-display text-xl font-semibold tracking-tight">
          {title}
        </h2>
        {description ? (
          <p
            id={descriptionId}
            className="mt-1.5 text-sm leading-relaxed text-muted-foreground text-pretty"
          >
            {description}
          </p>
        ) : null}
        <div className="mt-4">{children}</div>
        {footer ? <div className="mt-5">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}
