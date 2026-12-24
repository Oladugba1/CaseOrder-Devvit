import { AlertTriangle, RotateCcw } from 'lucide-react';
import { useMemo, type ReactNode } from 'react';
import { OnboardingDialog } from './components/OnboardingDialog';
import { Button, EmptyState } from './components/ui';
import { formatDisplayDate, parseDateKey } from './data/daily';
import { effectiveStreak } from './lib/streak';
import { useTheme } from './lib/useTheme';
import { BootScreen, PuzzleScreen, ResultScreen, StartScreen } from './screens';
import { useGameSession } from './state/useGameSession';

function ErrorScreen({ message }: { message: string | null }) {
  return (
    <div className="flex min-h-dvh flex-col justify-center py-10">
      <EmptyState
        icon={<AlertTriangle size={20} aria-hidden="true" />}
        title="Today's mystery is missing"
        message={message ?? 'Something went wrong while loading the puzzle. Reloading usually fixes it.'}
        action={
          <Button onClick={() => window.location.reload()}>
            <RotateCcw size={16} aria-hidden="true" />
            Try again
          </Button>
        }
      />
    </div>
  );
}

export function ThreadlineGame() {
  const { state, dispatch } = useGameSession();
  const { theme, toggleTheme } = useTheme();

  // 日期跟着谜题走，避免跨零点时标题日期和题目对不上
  const dateLabel = useMemo(
    () => formatDisplayDate(state.today ? parseDateKey(state.today) : new Date()),
    [state.today],
  );
  const streak = state.today ? effectiveStreak(state.streak, state.today) : 0;

  const openHelp = () => dispatch({ type: 'OPEN_ONBOARDING' });
  const closeHelp = () => dispatch({ type: 'CLOSE_ONBOARDING' });
  const goHome = () => dispatch({ type: 'GO_MENU' });

  let screen: ReactNode;

  if (state.phase === 'boot') {
    screen = <BootScreen />;
  } else if (state.phase === 'error') {
    screen = <ErrorScreen message={state.error} />;
  } else if (state.phase === 'playing' && state.puzzle) {
    screen = (
      <PuzzleScreen
        puzzle={state.puzzle}
        state={state}
        dispatch={dispatch}
        theme={theme}
        onToggleTheme={toggleTheme}
        onHelp={openHelp}
        onHome={goHome}
      />
    );
  } else if (state.phase === 'result' && state.puzzle && state.record) {
    screen = (
      <ResultScreen
        puzzle={state.puzzle}
        record={state.record}
        streak={state.streak}
        playerOrder={state.order}
        redditMode={state.storeKind === 'redis'}
        theme={theme}
        onToggleTheme={toggleTheme}
        onHelp={openHelp}
        onHome={goHome}
      />
    );
  } else if (state.puzzle) {
    screen = (
      <StartScreen
        issue={state.issue}
        dateLabel={dateLabel}
        streak={streak}
        maxStreak={state.streak.max}
        completed={Boolean(state.record)}
        score={state.record?.score ?? 0}
        storageOk={state.storageOk}
        theme={theme}
        onToggleTheme={toggleTheme}
        onHelp={openHelp}
        onPlay={() => dispatch({ type: 'START_PLAY' })}
      />
    );
  } else {
    screen = <ErrorScreen message={state.error} />;
  }

  return (
    <div className="paper-grain min-h-dvh w-full bg-background">
      <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col px-4">{screen}</div>
      <OnboardingDialog open={state.onboardingOpen} onClose={closeHelp} />
    </div>
  );
}
