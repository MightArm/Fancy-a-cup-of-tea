import {supportSection} from '@/content/site';
import {cn} from '@/lib/cn';
import {formatNumber} from '@/lib/format';
import {Icon} from '@/components/ui/Icon';

type Props = {
  reviewing: boolean;
  hasSelection: boolean;
};

export function StepIndicator({reviewing, hasSelection}: Props) {
  const steps = [
    {label: supportSection.stepOne, done: hasSelection, active: !hasSelection && !reviewing},
    {label: supportSection.stepTwo, done: reviewing, active: hasSelection && !reviewing},
    {label: supportSection.stepThree, done: false, active: reviewing},
  ];

  return (
    <ol className="flex items-center gap-2 sm:gap-3" aria-label="مراحل حمایت">
      {steps.map((step, index) => (
        <li
          key={step.label}
          aria-current={step.active ? 'step' : undefined}
          className={cn(
            'flex min-w-0 items-center gap-2',
            index < steps.length - 1 && 'sm:flex-1',
          )}
        >
          <span
            className={cn(
              'flex size-6 shrink-0 items-center justify-center rounded-full border text-[0.65rem] font-bold tabular-nums transition-colors sm:size-7 sm:text-xs',
              step.active && 'border-tea-strong bg-tea-strong text-cream',
              step.done && 'border-tea/40 bg-tea-soft text-tea-strong',
              !step.active && !step.done && 'border-line bg-paper text-ink-soft',
            )}
            aria-hidden="true"
          >
            {step.done ? <Icon name="check" size={12} strokeWidth={2.4} /> : formatNumber(index + 1)}
          </span>
          <span
            className={cn(
              'min-w-0 text-[0.64rem] leading-4 font-medium sm:text-xs sm:whitespace-nowrap',
              step.active ? 'text-ink' : 'text-ink-soft',
            )}
          >
            {step.label}
          </span>
          {index < steps.length - 1 && (
            <span
              aria-hidden="true"
              className={cn(
                'hidden h-px min-w-3 flex-1 sm:block',
                step.done ? 'bg-tea/45' : 'bg-line',
              )}
            />
          )}
        </li>
      ))}
    </ol>
  );
}
