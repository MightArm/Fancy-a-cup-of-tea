import {useMemo, useState} from 'react';
import {CUSTOM_AMOUNT, DONATION_CATEGORIES, findCategory} from '@shared/donation';
import {supportSection} from '@/content/site';
import {usePaymentMode} from '@/hooks/usePaymentMode';
import {useReducedMotion} from '@/hooks/useReducedMotion';
import {useReveals} from '@/hooks/useReveals';
import {ApiError, donationsApi} from '@/lib/api';
import {cn} from '@/lib/cn';
import {
  validateDonationDetails,
  type DonationDetails,
  type DonationErrors,
  type DonationSelection,
} from '@/lib/donationValidation';
import {formatNumber, normalizeAmountInput, parseAmountInput} from '@/lib/format';
import {CustomAmountOption} from '@/components/donation/CustomAmountOption';
import {DonationForm, type DonationFormDetails} from '@/components/donation/DonationForm';
import {DonationOptionCard} from '@/components/donation/DonationOptionCard';
import {DonationSummary} from '@/components/donation/DonationSummary';
import {PaymentModeNotice} from '@/components/donation/PaymentModeNotice';
import {StepIndicator} from '@/components/donation/StepIndicator';
import {SectionHeading} from '@/components/ui/SectionHeading';

type View = 'details' | 'review';

const emptyDetails: DonationFormDetails = {
  name: '',
  message: '',
  isAnonymous: false,
  publishConsent: false,
};

export function Donation() {
  const reduced = useReducedMotion();
  const ref = useReveals<HTMLElement>(!reduced);
  const paymentMode = usePaymentMode();

  const [selection, setSelection] = useState<DonationSelection>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [details, setDetails] = useState<DonationFormDetails>(emptyDetails);
  const [errors, setErrors] = useState<DonationErrors>({});
  const [view, setView] = useState<View>('details');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const validation = useMemo(() => {
    const value: DonationDetails = {
      selection,
      customAmount,
      name: details.name,
      message: details.message,
      isAnonymous: details.isAnonymous,
      publishConsent: details.publishConsent,
    };
    return validateDonationDetails(value);
  }, [
    selection,
    customAmount,
    details.name,
    details.message,
    details.isAnonymous,
    details.publishConsent,
  ]);

  const amount = validation.amount;
  const customPreview = parseAmountInput(customAmount);
  const categoryTitle =
    selection === 'custom'
      ? supportSection.customTitle
      : selection
        ? (findCategory(selection)?.title ?? '—')
        : 'هنوز انتخاب نشده';
  const effectiveConsent = details.publishConsent && details.message.trim().length > 0;
  const displayName = details.isAnonymous
    ? 'مهمون ناشناس'
    : details.name.trim() || 'مهمون';

  const focusFirstError = (nextErrors: DonationErrors) => {
    requestAnimationFrame(() => {
      if (nextErrors.amount) {
        if (selection === 'custom') document.getElementById('custom-amount')?.focus();
        else document.getElementById('donation-options')?.focus();
        return;
      }
      if (nextErrors.name) {
        document.getElementById('supporter-name')?.focus();
        return;
      }
      if (nextErrors.message || nextErrors.consent) {
        document.getElementById('supporter-message')?.focus();
      }
    });
  };

  const select = (next: DonationSelection) => {
    setSelection(next);
    setErrors((previous) => {
      if (!previous.amount) return previous;
      const copy = {...previous};
      delete copy.amount;
      return copy;
    });
    setSubmitError(null);
    if (view === 'review') setView('details');
  };

  const changeCustomAmount = (value: string) => {
    setSelection('custom');
    setCustomAmount(normalizeAmountInput(value));
    setErrors((previous) => {
      if (!previous.amount) return previous;
      const copy = {...previous};
      delete copy.amount;
      return copy;
    });
    setSubmitError(null);
  };

  const updateDetails = (patch: Partial<DonationFormDetails>) => {
    setDetails((previous) => {
      const next = {...previous, ...patch};
      if (patch.message !== undefined && next.message.trim() === '') {
        next.publishConsent = false;
      }
      return next;
    });

    setErrors((previous) => {
      const next = {...previous};
      if (patch.name !== undefined) delete next.name;
      if (patch.message !== undefined) {
        delete next.message;
        delete next.consent;
      }
      if (patch.publishConsent !== undefined) delete next.consent;
      return next;
    });
    setSubmitError(null);
  };

  const continueToReview = () => {
    const current = validateDonationDetails({
      selection,
      customAmount,
      name: details.name,
      message: details.message,
      isAnonymous: details.isAnonymous,
      publishConsent: details.publishConsent,
    });

    if (!current.valid) {
      setErrors(current.errors);
      focusFirstError(current.errors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setView('review');
  };

  const confirmDonation = async () => {
    if (submitting) return;

    const current = validateDonationDetails({
      selection,
      customAmount,
      name: details.name,
      message: details.message,
      isAnonymous: details.isAnonymous,
      publishConsent: details.publishConsent,
    });

    if (!current.valid || current.amount === null || !selection) {
      setErrors(current.errors);
      setView('details');
      focusFirstError(current.errors);
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const response = await donationsApi.create({
        ...(selection === 'custom'
          ? {customAmount: current.amount}
          : {categoryId: selection}),
        supporter: {
          name: details.isAnonymous ? undefined : details.name.trim() || undefined,
          message: details.message.trim() || undefined,
          isAnonymous: details.isAnonymous,
          publishConsent: current.hasPublishConsent,
        },
      });
      window.location.assign(response.redirectUrl);
    } catch (error) {
      setSubmitting(false);
      if (error instanceof ApiError) {
        setSubmitError(error.message);
        if (error.fieldErrors) {
          const fieldErrors: DonationErrors = {};
          if (error.fieldErrors.customAmount) fieldErrors.amount = error.fieldErrors.customAmount;
          if (error.fieldErrors.category) fieldErrors.amount = error.fieldErrors.category;
          if (error.fieldErrors.name) fieldErrors.name = error.fieldErrors.name;
          if (error.fieldErrors.message) fieldErrors.message = error.fieldErrors.message;
          if (error.fieldErrors.consent) fieldErrors.consent = error.fieldErrors.consent;
          if (Object.keys(fieldErrors).length > 0) {
            setErrors(fieldErrors);
            setView('details');
            focusFirstError(fieldErrors);
          }
        }
      } else {
        setSubmitError(supportSection.errors.generic);
      }
    }
  };

  const goBackToDetails = () => {
    setView('details');
    requestAnimationFrame(() => {
      const target = details.isAnonymous ? 'supporter-message' : 'supporter-name';
      document.getElementById(target)?.focus();
    });
  };

  return (
    <section
      ref={ref}
      id="support"
      aria-labelledby="support-title"
      className="section-pad border-b border-line/60 bg-paper-2/60"
    >
      <div className="wrap">
        <SectionHeading
          id="support-title"
          eyebrow={supportSection.eyebrow}
          title={supportSection.heading}
          intro={supportSection.intro}
        />

        <div className="mt-7" data-reveal>
          <PaymentModeNotice mode={paymentMode} />
        </div>

        <div className="mt-7" data-reveal>
          <StepIndicator reviewing={view === 'review'} hasSelection={selection !== null} />
        </div>

        <fieldset
          id="donation-options"
          tabIndex={-1}
          data-reveal
          aria-describedby={
            errors.amount && selection !== 'custom'
              ? 'donation-options-note donation-options-error'
              : 'donation-options-note'
          }
          className="mt-6 min-w-0 rounded-card border border-transparent focus-visible:border-line"
        >
          <legend className="sr-only">یکی از گزینه‌های حمایت را انتخاب کن</legend>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <p id="donation-options-note" className="text-sm text-ink-muted">
              {supportSection.selectNote}
            </p>
            {errors.amount && selection !== 'custom' && (
              <p
                id="donation-options-error"
                role="alert"
                className="text-[0.8rem] font-medium text-error"
              >
                {errors.amount}
              </p>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {DONATION_CATEGORIES.map((category) => (
              <DonationOptionCard
                key={category.id}
                category={category}
                selected={selection === category.id}
                onSelect={() => select(category.id)}
              />
            ))}

            <CustomAmountOption
              selected={selection === 'custom'}
              value={customAmount}
              preview={customPreview}
              error={selection === 'custom' ? errors.amount : undefined}
              onSelect={() => select('custom')}
              onChange={changeCustomAmount}
            />
          </div>

          <p className="mt-2 text-[0.7rem] text-ink-soft">
            مبلغ‌ها به تومان‌اند. محدودهٔ مبلغ دلخواه از{' '}
            {formatNumber(CUSTOM_AMOUNT.min)} تا {formatNumber(CUSTOM_AMOUNT.max)} تومان است.
          </p>
        </fieldset>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(19rem,0.65fr)] lg:items-start">
          <div className="order-2 lg:order-1" data-reveal>
            <DonationForm
              view={view}
              amount={amount}
              categoryTitle={categoryTitle}
              details={details}
              errors={errors}
              effectiveConsent={effectiveConsent}
              submitting={submitting}
              submitError={submitError}
              onChange={updateDetails}
              onContinue={continueToReview}
              onEdit={goBackToDetails}
              onConfirm={confirmDonation}
            />
          </div>

          <div
            className={cn('order-1 self-start lg:order-2 lg:sticky lg:top-24')}
            data-reveal
          >
            <DonationSummary
              amount={amount}
              categoryTitle={categoryTitle}
              displayName={displayName}
              message={details.message}
              hasPublishConsent={effectiveConsent}
              mode={paymentMode}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
