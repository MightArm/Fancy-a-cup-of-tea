import {CUSTOM_AMOUNT, CURRENCY_LABEL} from '@shared/donation';
import {supportSection} from '@/content/site';
import {cn} from '@/lib/cn';
import {formatNumber, formatToman} from '@/lib/format';
import {inputClass} from '@/components/ui/FormField';
import {Icon} from '@/components/ui/Icon';

type Props = {
  selected: boolean;
  value: string;
  preview: number | null;
  error?: string;
  onSelect: () => void;
  onChange: (value: string) => void;
};

export function CustomAmountOption({selected, value, preview, error, onSelect, onChange}: Props) {
  const describedBy = error ? 'custom-amount-error' : 'custom-amount-hint';

  const displayValue = value === '' ? '' : formatNumber(Number(value));

  return (
    <div
      className={cn(
        'col-span-full rounded-card border bg-paper p-4 transition-colors sm:p-5',
        selected ? 'border-tea-strong bg-tea-soft/25' : 'border-line',
        error && 'border-error/60',
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="radio"
            name="donation-category"
            value="custom"
            checked={selected}
            onChange={onSelect}
            className="mt-1 size-4 shrink-0 accent-tea-strong"
          />
          <span>
            <span className="block text-sm font-extrabold text-ink">
              {supportSection.customLabel}
            </span>
            <span className="mt-0.5 block text-xs leading-5 text-ink-soft">
              از {formatNumber(CUSTOM_AMOUNT.min)} تا {formatNumber(CUSTOM_AMOUNT.max)}{' '}
              {CURRENCY_LABEL}
            </span>
          </span>
        </label>

        <div className="w-full sm:max-w-[15rem]">
          <div className="relative">
            <input
              id="custom-amount"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              aria-label={`مبلغ دلخواه به ${CURRENCY_LABEL}`}
              aria-invalid={error ? true : undefined}
              aria-describedby={describedBy}
              value={displayValue}
              onFocus={onSelect}
              onChange={(event) => onChange(event.target.value)}
              placeholder={supportSection.customPlaceholder}
              className={cn(
                inputClass,
                'pe-16 text-end text-lg font-bold tabular-nums',
                error && 'border-error',
              )}
            />
            <span className="pointer-events-none absolute inset-y-0 end-3 flex items-center text-xs text-ink-soft">
              {CURRENCY_LABEL}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-2 min-h-5 text-[0.78rem] leading-5">
        {error ? (
          <p id="custom-amount-error" role="alert" className="flex items-start gap-1.5 text-error">
            <Icon name="info" size={14} className="mt-0.5 shrink-0" />
            {error}
          </p>
        ) : (
          <div id="custom-amount-hint">
            {preview !== null && (
              <p className="font-medium text-tea-strong">یعنی {formatToman(preview)}</p>
            )}
            <p className={preview !== null ? 'sr-only' : 'text-ink-soft'}>
              مبلغ رو به تومان و بدون اعشار وارد کن.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
