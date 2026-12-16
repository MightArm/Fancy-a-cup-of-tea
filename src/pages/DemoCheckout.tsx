import {useEffect, useState} from 'react';
import type {DonationView} from '@shared/types';
import {ApiError, donationsApi} from '@/lib/api';
import {formatJalaliDate, formatToman} from '@/lib/format';
import {PaymentShell} from '@/components/layout/PaymentShell';
import {Button, buttonClass} from '@/components/ui/Button';
import {Icon} from '@/components/ui/Icon';

export function DemoCheckout({donationId}: {donationId: string}) {
  const [donation, setDonation] = useState<DonationView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState<'complete' | 'cancel' | null>(null);

  useEffect(() => {
    let cancelled = false;
    donationsApi
      .get(donationId)
      .then((response) => {
        if (!cancelled) setDonation(response.donation);
      })
      .catch((reason) => {
        if (!cancelled) {
          setError(reason instanceof ApiError ? reason.message : 'این حمایت پیدا نشد.');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [donationId]);

  const goToResult = () => {
    window.location.assign(`/donation/${encodeURIComponent(donationId)}`);
  };

  const complete = async () => {
    if (busy) return;
    setBusy('complete');
    setActionError(null);
    try {
      await donationsApi.completeDemo(donationId);
      goToResult();
    } catch (reason) {
      setBusy(null);
      setActionError(reason instanceof ApiError ? reason.message : 'انجام این کار ممکن نشد.');
    }
  };

  const cancel = async () => {
    if (busy) return;
    setBusy('cancel');
    setActionError(null);
    try {
      await donationsApi.cancel(donationId);
      goToResult();
    } catch (reason) {
      setBusy(null);
      setActionError(reason instanceof ApiError ? reason.message : 'انجام این کار ممکن نشد.');
    }
  };

  if (error) {
    return (
      <PaymentShell>
        <div className="result-in rounded-card border border-error/25 bg-error/5 p-6 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-error/10 text-error">
            <Icon name="info" size={24} />
          </span>
          <h1 className="mt-4 text-xl font-extrabold text-ink">این صفحه باز نشد</h1>
          <p className="mt-2 text-sm leading-7 text-ink-muted">{error}</p>
          <a href="/" className={buttonClass({variant: 'primary', size: 'md', className: 'mt-5'})}>
            برگشت به سایت
          </a>
        </div>
      </PaymentShell>
    );
  }

  if (!donation) {
    return (
      <PaymentShell>
        <div
          className="animate-pulse rounded-card border border-line bg-paper-2/60 p-8"
          role="status"
          aria-live="polite"
        >
          <div className="h-6 w-40 rounded bg-paper-3" />
          <div className="mt-4 h-4 w-full rounded bg-paper-3" />
          <div className="mt-2 h-4 w-2/3 rounded bg-paper-3" />
          <div className="mt-8 h-24 rounded bg-paper-3" />
          <span className="sr-only">داریم وضعیت این حمایت رو می‌گیریم...</span>
        </div>
      </PaymentShell>
    );
  }

  const pending = donation.status === 'pending';
  const alreadyDemo = donation.status === 'demo';

  return (
    <PaymentShell>
      <div className="result-in overflow-hidden rounded-card border border-sage/45 bg-paper shadow-[0_22px_60px_-45px_rgba(48,37,31,0.6)]">
        <div className="demo-stripes border-b border-sage/35 bg-sage/10 px-5 py-3 text-center">
          {/* <p className="flex items-center justify-center gap-2 text-xs font-bold text-sage-strong">
            <Icon name="info" size={15} />
            حالت نمایشی · هیچ پرداخت واقعی انجام نمی‌شود
          </p> */}
          <p className="flex items-center justify-center gap-2 text-xs font-bold text-sage-strong">
            <Icon name="info" size={15} />
            این صفحه برای اطمینان از پرداختته
          </p>
        </div>

        <div className="p-5 sm:p-8">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full border border-line bg-paper-2 text-tea-strong">
            <Icon name="cup" size={24} />
          </span>
          <h1 className="mt-4 text-center text-2xl font-extrabold text-ink">
           مطمئنی می‌خوای ادامه بدی؟
          </h1>
          <p className="mx-auto mt-3 max-w-md text-center text-sm leading-7 text-ink-muted">
از نیت شما بابت این حرکتتون قدردانی می‌کنیم.
          </p>

          <div className="mt-6 rounded-[8px] border border-line bg-cream/70 p-4">
            <p className="text-[0.68rem] font-semibold text-ink-soft">مبلغ</p>
            <p className="mt-1 text-[1.9rem] leading-tight font-extrabold tabular-nums text-tea-strong">
              {formatToman(donation.amountToman)}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
              <span>{donation.category.title}</span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <Icon name="calendar" size={12} />
                {formatJalaliDate(donation.createdAt)}
              </span>
            </div>
          </div>

          {actionError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-[8px] border border-error/30 bg-error/5 p-3 text-sm leading-6 text-error"
            >
              <Icon name="info" size={16} className="mt-0.5 shrink-0" />
              {actionError}
            </div>
          )}

          {pending ? (
            <div className="mt-6 flex flex-col gap-3">
              <Button
                type="button"
                size="lg"
                onClick={complete}
                disabled={busy !== null}
                className="w-full"
              >
                {busy === 'complete' ? (
                  <>
                    <Icon name="loader" size={17} className="animate-spin" />
                    داریم نتیجه رو ثبت می‌کنیم...
                  </>
                ) : (
                  <>
                    ثبت
                    <Icon name="check" size={17} />
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={cancel}
                disabled={busy !== null}
                className="w-full"
              >
                {busy === 'cancel' ? (
                  <>
                    <Icon name="loader" size={16} className="animate-spin" />
                    داریم لغو می‌کنیم...
                  </>
                ) : (
                  'انصراف'
                )}
              </Button>
            </div>
          ) : (
            <div className="mt-6 rounded-[8px] border border-line bg-paper-2/40 p-4 text-center">
              <p className="text-sm font-semibold text-ink">
                {alreadyDemo ? 'نتیجهٔ آزمایشی قبلاً ثبت شده.' : 'این حمایت دیگه در انتظار پرداخت نیست.'}
              </p>
              <Button type="button" size="md" onClick={goToResult} className="mt-3 w-full sm:w-auto">
                دیدن نتیجه
                <Icon name="arrow-left" size={16} />
              </Button>
            </div>
          )}

          <p className="mt-5 flex items-start justify-center gap-2 text-center text-[0.68rem] leading-5 text-ink-soft">
            <Icon name="lock" size={13} className="mt-0.5 shrink-0" />
            این سایت هیچ‌وقت شمارهٔ کارت، CVV یا رمز بانکی نمی‌خواهد.
          </p>
        </div>
      </div>
    </PaymentShell>
  );
}
