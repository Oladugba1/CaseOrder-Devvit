import { ArrowLeft, HelpCircle, Moon, Sun } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '../lib/cn';
import type { Theme } from '../lib/useTheme';

export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'font-display font-semibold uppercase leading-none tracking-[0.2em]',
        className,
      )}
    >
      CaseOrder
    </span>
  );
}

export function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
    >
      {children}
    </button>
  );
}

export interface TopBarProps {
  issue: number;
  theme: Theme;
  onToggleTheme: () => void;
  onHelp: () => void;
  onHome?: () => void;
}

export function TopBar({ issue, theme, onToggleTheme, onHelp, onHome }: TopBarProps) {
  return (
    <header className="flex items-center justify-between gap-2 pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))]">
      <div className="flex min-w-0 items-center gap-1">
        {onHome ? (
          <button
            type="button"
            onClick={onHome}
            aria-label="Back to start"
            className="-ml-2 flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft size={18} aria-hidden="true" />
          </button>
        ) : null}
        <Wordmark className="text-[12px] text-foreground/80" />
      </div>

      <div className="flex items-center gap-0.5">
        <span className="mr-1 whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground tabular-nums">
          No. {issue}
        </span>
        <IconButton label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} onClick={onToggleTheme}>
          {theme === 'dark' ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
        </IconButton>
        <IconButton label="How to play" onClick={onHelp}>
          <HelpCircle size={17} aria-hidden="true" />
        </IconButton>
      </div>
    </header>
  );
}
