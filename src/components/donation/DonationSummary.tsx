import type {PaymentModeState} from '@/hooks/usePaymentMode';
import {supportSection} from '@/content/site';
import {cn} from '@/lib/cn';
import {formatCompactMessage, formatToman} from '@/lib/format';
import {Icon} from '@/components/ui/Icon';

type Props = {
  amount: number | null;
  categoryTitle: string;
  displayName: string;
  message: string;
  hasPublishConsent: boolean;
  mode: PaymentModeState;
  className?: string;
};

export function DonationSummary({
  amount,
  categoryTitle,
  displayName,
  message,
  hasPublishConsent,
  mode,
  className,
}: Props) {
  return (
    <aside
      aria-label="خلاصهٔ حمایت"
      className={cn('rounded-card border border-line bg-cream/75 p-5 sm:p-6', className)}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-extrabold text-ink">{supportSection.summaryTitle}</h3>
        <span className="flex size-8 items-center justify-center rounded-full bg-tea-soft text-tea-strong">
          <Icon name="cup" size={17} />
        </span>
      </div>

      <div className="mt-4 rounded-[8px] border border-dashed border-line bg-paper/70 px-4 py-4">
        <p className="text-[0.68rem] font-semibold text-ink-soft">{supportSection.amountLabel}</p>
        <p
          key={amount ?? 'empty'}
          aria-live="polite"
          className={cn(
            'mt-1 text-[1.7rem] leading-tight font-extrabold tabular-nums',
            amount === null ? 'text-ink-soft' : 'result-in text-tea-strong',
          )}
        >
          {amount === null ? '—' : formatToman(amount)}
        </p>
        <p className="mt-2 text-xs text-ink-muted">{categoryTitle}</p>
      </div>

      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex items-start justify-between gap-4">
          <dt className="text-ink-soft">{supportSection.displayAsLabel}</dt>
          <dd className="text-end font-medium text-ink">{displayName}</dd>
        </div>
        <div className="flex items-start justify-between gap-4">
          <dt className="text-ink-soft">{supportSection.publicMessageLabel}</dt>
          <dd className="max-w-[13rem] text-end font-medium text-ink">
            {!message
              ? supportSection.noPublicMessage
              : hasPublishConsent
                ? formatCompactMessage(message, 64)
                : 'فقط برای خودمون'}
          </dd>
        </div>
        <div className="flex items-start justify-between gap-4">
          <dt className="text-ink-soft">انتشار</dt>
          <dd
            className={cn(
              'text-end text-xs font-semibold',
              hasPublishConsent ? 'text-success' : 'text-ink-soft',
            )}
          >
            {hasPublishConsent ? supportSection.consentOn : supportSection.consentOff}
          </dd>
        </div>
      </dl>

      {/* {mode === 'demo' && (
        <p className="mt-4 flex items-start gap-2 border-t border-line pt-3 text-[0.7rem] leading-5 text-sage-strong">
          <Icon name="info" size={14} className="mt-0.5 shrink-0" />
          این یه حمایت نمایشیه؛ هیچ مبلغی جابه‌جا نمی‌شه.
        </p>
      )} */}

      {mode === 'live' && (
        <p className="mt-4 flex items-start gap-2 border-t border-line pt-3 text-[0.7rem] leading-5 text-ink-muted">
          <Icon name="lock" size={14} className="mt-0.5 shrink-0 text-tea-strong" />
          پرداخت در صفحهٔ امن درگاه انجام می‌شه.
        </p>
      )}

      <p className="mt-3 flex items-start gap-2 border-t border-line pt-3 text-[0.7rem] leading-5 text-ink-soft">
        <Icon name="lock" size={14} className="mt-0.5 shrink-0 text-tea" />
        {supportSection.noCardNotice}
      </p>
    </aside>
  );
}
