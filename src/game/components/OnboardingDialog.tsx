import { Button, Dialog } from './ui';

const STEPS = [
  {
    title: 'Read the clues',
    body: 'Four to six cards, each true on its own. Only one order makes the whole thing click.',
  },
  {
    title: 'Put them in order',
    body: 'Drag the grip on the left, or use the arrows. First to last: what happened, then what followed.',
  },
  {
    title: 'Submit and compare',
    body: 'You get two tries. Correct positions turn green — rearrange the rest and go again.',
  },
];

export function OnboardingDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="How to play"
      description="One mystery a day. Three minutes, if that."
      footer={
        <Button fullWidth size="lg" onClick={onClose}>
          Got it
        </Button>
      }
    >
      <ol className="space-y-3.5">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-3">
            <span
              aria-hidden="true"
              className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-soft font-display text-xs font-bold text-accent"
            >
              {index + 1}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-snug">{step.title}</p>
              <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground text-pretty">
                {step.body}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-4 rounded-2xl bg-muted px-3.5 py-3 text-xs leading-relaxed text-muted-foreground">
        Two tries per mystery. A hint costs 15 points. Your streak counts the days you solve — miss a
        day and it starts again at one.
      </p>
    </Dialog>
  );
}
