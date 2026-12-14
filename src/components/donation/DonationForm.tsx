import {useEffect, useRef, type FormEvent} from 'react';
import {supportSection} from '@/content/site';
import type {DonationErrors} from '@/lib/donationValidation';
import {cn} from '@/lib/cn';
import {formatNumber, formatToman} from '@/lib/format';
import {Button} from '@/components/ui/Button';
import {FormField, fieldA11y, inputClass} from '@/components/ui/FormField';
import {Icon} from '@/components/ui/Icon';

export type DonationFormDetails = {
  name: string;
  message: string;
  isAnonymous: boolean;
  publishConsent: boolean;
};

type Props = {
  view: 'details' | 'review';
  amount: number | null;
  categoryTitle: string;
  details: DonationFormDetails;
  errors: DonationErrors;
  effectiveConsent: boolean;
  submitting: boolean;
  submitError: string | null;
  onChange: (patch: Partial<DonationFormDetails>) => void;
  onContinue: () => void;
  onEdit: () => void;
  onConfirm: () => void;
};

export function DonationForm({
  view,
  amount,
  categoryTitle,
  details,
  errors,
  effectiveConsent,
  submitting,
  submitError,
  onChange,
  onContinue,
  onEdit,
  onConfirm,
}: Props) {
  const reviewHeadingRef = useRef<HTMLHeadingElement>(null);
  const consentDisabled = details.message.trim().length === 0;
  const displayName = details.isAnonymous
    ? 'مهمون ناشناس'
    : details.name.trim() || 'مهمون';

  useEffect(() => {
    if (view === 'review') reviewHeadingRef.current?.focus();
  }, [view]);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    if (view === 'review') onConfirm();
    else onContinue();
  };

  const nameHint = details.isAnonymous
    ? supportSection.anonymousNameHint
    : supportSection.nameHint;
  const nameA11y = fieldA11y('supporter-name', {error: errors.name, hint: nameHint});
  const messageA11y = fieldA11y('supporter-message', {
    error: errors.message,
    hint: supportSection.messageHint,
  });
  const consentDescription = errors.consent ? 'consent-hint consent-error' : 'consent-hint';

  return (
    <form
      id="donation-form"
      noValidate
      onSubmit={onSubmit}
      aria-busy={submitting}
      className="rounded-card border border-line bg-paper p-5 sm:p-7"
    >
      {view === 'details' ? (
        <>
          <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
            <div>
              <p className="text-[0.68rem] font-bold text-tea-strong">مرحله ۲</p>
              <h3 className="mt-1 text-lg font-extrabold text-ink">{supportSection.formEyebrow}</h3>
            </div>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-paper-2 text-tea-strong">
              <Icon name="heart" size={17} />
            </span>
          </div>

          <p className="mt-3 text-sm leading-6 text-ink-soft">{supportSection.formNote}</p>

          <div className="mt-5 space-y-4">
            <FormField
              id="supporter-name"
              label={supportSection.nameLabel}
              optional
              hint={nameHint}
              error={errors.name}
            >
              <input
                {...nameA11y}
                type="text"
                autoComplete="name"
                maxLength={60}
                value={details.name}
                disabled={details.isAnonymous}
                onChange={(event) => onChange({name: event.target.value})}
                placeholder={supportSection.namePlaceholder}
                className={cn(inputClass, details.isAnonymous && 'cursor-not-allowed opacity-60')}
              />
            </FormField>

            <FormField
              id="supporter-message"
              label={supportSection.messageLabel}
              optional
              hint={supportSection.messageHint}
              error={errors.message}
              counter={`${formatNumber(details.message.length)} / ${formatNumber(400)}`}
            >
              <textarea
                {...messageA11y}
                rows={4}
                maxLength={400}
                value={details.message}
                onChange={(event) => onChange({message: event.target.value})}
                placeholder={supportSection.messagePlaceholder}
                className={cn(inputClass, 'min-h-28 leading-7')}
              />
            </FormField>

            <label className="flex cursor-pointer items-start gap-3 rounded-[8px] border border-line bg-paper/60 p-3.5 transition-colors hover:bg-paper-2/40">
              <input
                id="anonymous-support"
                type="checkbox"
                checked={details.isAnonymous}
                onChange={(event) => onChange({isAnonymous: event.target.checked})}
                className="mt-0.5 size-4 shrink-0 accent-tea-strong"
              />
              <span>
                <span className="block text-sm font-semibold text-ink">
                  {supportSection.anonymousLabel}
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-ink-soft">
                  {supportSection.anonymousHint}
                </span>
              </span>
            </label>

            <div
              className={cn(
                'rounded-[8px] border p-3.5 transition-colors',
                errors.consent
                  ? 'border-error/40 bg-error/5'
                  : 'border-line bg-paper/60',
                consentDisabled && 'opacity-70',
              )}
            >
              <label
                className={cn(
                  'flex items-start gap-3',
                  consentDisabled ? 'cursor-not-allowed' : 'cursor-pointer',
                )}
              >
                <input
                  id="publish-consent"
                  type="checkbox"
                  checked={effectiveConsent}
                  disabled={consentDisabled}
                  onChange={(event) => onChange({publishConsent: event.target.checked})}
                  aria-invalid={errors.consent ? true : undefined}
                  aria-describedby={consentDescription}
                  className="mt-0.5 size-4 shrink-0 accent-tea-strong"
                />
                <span>
                  <span className="block text-sm font-semibold text-ink">
                    {details.isAnonymous
                      ? supportSection.consentAnonymousLabel
                      : supportSection.consentLabel}
                  </span>
                  <span id="consent-hint" className="mt-0.5 block text-xs leading-5 text-ink-soft">
                    {consentDisabled
                      ? supportSection.consentNeedsMessage
                      : supportSection.consentHint}
                  </span>
                </span>
              </label>
              {errors.consent && (
                <p
                  id="consent-error"
                  role="alert"
                  className="mt-2 flex items-start gap-1.5 text-[0.78rem] text-error"
                >
                  <Icon name="info" size={14} className="mt-0.5 shrink-0" />
                  {errors.consent}
                </p>
              )}
            </div>
          </div>

          {submitError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-[8px] border border-error/30 bg-error/5 p-3 text-sm leading-6 text-error"
            >
              <Icon name="info" size={16} className="mt-0.5 shrink-0" />
              {submitError}
            </div>
          )}

          <Button type="submit" size="lg" className="mt-6 w-full">
            {supportSection.continueCta}
            <Icon name="arrow-left" size={17} />
          </Button>

          <p className="mt-3 text-center text-[0.7rem] leading-5 text-ink-soft">
            {supportSection.noCardNotice}
          </p>
        </>
      ) : (
        <>
          <div className="flex items-start justify-between gap-4 border-b border-line pb-4">
            <div>
              <p className="text-[0.68rem] font-bold text-tea-strong">مرحله ۳</p>
              <h3
                ref={reviewHeadingRef}
                tabIndex={-1}
                className="mt-1 text-lg font-extrabold text-ink outline-none"
              >
                {supportSection.reviewTitle}
              </h3>
            </div>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-tea-soft text-tea-strong">
              <Icon name="check" size={17} strokeWidth={2.2} />
            </span>
          </div>

          <div className="mt-5 rounded-[8px] border border-line bg-cream/70 p-4">
            <p className="text-[0.68rem] font-semibold text-ink-soft">
              {supportSection.amountLabel}
            </p>
            <p className="mt-1 text-[2rem] leading-tight font-extrabold tabular-nums text-tea-strong">
              {amount === null ? '—' : formatToman(amount)}
            </p>
            <p className="mt-1 text-sm text-ink-muted">{categoryTitle}</p>
          </div>

          <dl className="mt-5 divide-y divide-line/80 text-sm">
            <div className="flex items-start justify-between gap-5 py-3 first:pt-0">
              <dt className="text-ink-soft">{supportSection.displayAsLabel}</dt>
              <dd className="text-end font-medium text-ink">{displayName}</dd>
            </div>
            <div className="flex items-start justify-between gap-5 py-3">
              <dt className="text-ink-soft">{supportSection.messageLabel}</dt>
              <dd className="max-w-[18rem] text-end text-ink">
                {details.message.trim() ? (
                  <>
                    <span className="block max-h-40 overflow-y-auto whitespace-pre-line leading-7">
                      {details.message}
                    </span>
                    <span
                      className={cn(
                        'mt-1 inline-block text-[0.65rem] font-semibold',
                        effectiveConsent ? 'text-success' : 'text-ink-soft',
                      )}
                    >
                      {effectiveConsent ? 'با اجازهٔ انتشار عمومی' : 'فقط برای خودمون'}
                    </span>
                  </>
                ) : (
                  <span className="text-ink-soft">{supportSection.noPublicMessage}</span>
                )}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-5 py-3 last:pb-0">
              <dt className="text-ink-soft">اجازهٔ انتشار</dt>
              <dd
                className={cn(
                  'text-end text-xs font-semibold',
                  effectiveConsent ? 'text-success' : 'text-ink-soft',
                )}
              >
                {effectiveConsent ? supportSection.consentOn : supportSection.consentOff}
              </dd>
            </div>
          </dl>

          {submitError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-[8px] border border-error/30 bg-error/5 p-3 text-sm leading-6 text-error"
            >
              <Icon name="info" size={16} className="mt-0.5 shrink-0" />
              {submitError}
            </div>
          )}

          <div className="mt-5 flex flex-col gap-3">
            <Button type="submit" size="lg" disabled={submitting} className="w-full">
              {submitting ? (
                <>
                  <Icon name="loader" size={17} className="animate-spin" />
                  {supportSection.submittingCta}
                </>
              ) : (
                <>
                  {supportSection.confirmCta}
                  <Icon name="arrow-left" size={17} />
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="md"
              disabled={submitting}
              onClick={onEdit}
              className="w-full"
            >
              {supportSection.editCta}
            </Button>
          </div>

          <p className="mt-3 text-center text-[0.7rem] leading-5 text-ink-soft">
            {supportSection.reviewNote}
          </p>
        </>
      )}
    </form>
  );
}
