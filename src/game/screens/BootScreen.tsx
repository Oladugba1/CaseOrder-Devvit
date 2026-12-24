import { Wordmark } from '../components/Chrome';

/** 启动态：读取存档与今日谜题时的骨架屏 */
export function BootScreen() {
  return (
    <div className="flex min-h-dvh flex-col" aria-busy="true" aria-live="polite">
      <div className="pb-2 pt-[calc(0.5rem+env(safe-area-inset-top))]">
        <Wordmark className="text-[12px] text-foreground/40" />
      </div>
      <div className="flex flex-1 flex-col justify-center gap-4">
        <div className="h-3 w-32 animate-pulse rounded-full bg-muted" />
        <div className="h-12 w-3/4 animate-pulse rounded-2xl bg-muted" />
        <div className="h-4 w-40 animate-pulse rounded-full bg-muted" />
        <div className="mt-6 space-y-2.5">
          <div className="h-24 animate-pulse rounded-card bg-muted" />
          <div className="h-24 animate-pulse rounded-card bg-muted" />
          <div className="h-24 animate-pulse rounded-card bg-muted" />
        </div>
      </div>
      <p className="pb-[calc(1rem+env(safe-area-inset-bottom))] text-center text-xs text-muted-foreground">
        Setting up today&rsquo;s mystery…
      </p>
    </div>
  );
}
