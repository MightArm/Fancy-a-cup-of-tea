import {useEffect, useState} from 'react';
import type {DonationStatus, DonationView} from '@shared/types';
import {ApiError, donationsApi} from '@/lib/api';
import {formatJalaliDate, formatToman} from '@/lib/format';
import {PaymentShell} from '@/components/layout/PaymentShell';
import {Button, buttonClass} from '@/components/ui/Button';
import {Icon, type IconName} from '@/components/ui/Icon';

type Presentation = {
  icon: IconName;
  tone: 'success' | 'info' | 'error' | 'muted';
  eyebrow: string;
  title: string;
  body: string;
};

const presentations: Record<DonationStatus, Presentation> = {
  paid: {
    icon: 'check',
    tone: 'success',
    eyebrow: 'پرداخت تأیید شد',
    title: 'ممنون که مهمونمون کردی',
    body: 'پرداختت با تأیید سرور ثبت شد. این دلگرمی کمک می‌کنه قصه‌های بیشتری راهی قفسه‌های فارسی بشن. اگه اجازهٔ انتشار داده باشی، پیامت بعد از بازبینی توی بخش «از مهمون‌هامون» دیده می‌شه.',
  },
  demo: {
    icon: 'info',
    tone: 'info',
    eyebrow: 'نتیجه پرداخت',
    title: 'همش پرنک بود ما درگاه پرداخت نداریم!',
    body: 'هیچ مبلغی از حساب شما جابه‌جا نشده. ولی اگر بازم مایلید هوای مارو داشته باشید، میتونید به شماره کارت پایین هرمقدار که مدنظر دارید واریز کنید. بازم از نیت شما برای حمایت از ما قدردانی میکنیم. شماره شبا جهت واریز: IR38 0560 0806 8000 5299 1830 02 بنام نگار حاتمی و مهدی جان نثاری.',
  },
  pending: {
    icon: 'refresh',
    tone: 'muted',
    eyebrow: 'در انتظار نتیجه',
    title: 'هنوز نتیجهٔ پرداخت نیومده',
    body: 'اگه همین الان از درگاه برگشتی، ممکنه تأیید چند لحظه طول بکشه. وضعیت صفحه رو تازه کن. اگه مبلغی کم شد ولی وضعیت هنوز همین موند، با رسید درگاه با ما تماس بگیر.',
  },
  failed: {
    icon: 'close',
    tone: 'error',
    eyebrow: 'پرداخت ناموفق',
    title: 'پرداخت انجام نشد',
    body: 'پرداخت تأیید نشد و حمایتی ثبت نشده. اگه دوست داری، می‌تونی یه بار دیگه از بخش حمایت شروع کنی.',
  },
  canceled: {
    icon: 'info',
    tone: 'muted',
    eyebrow: 'لغو شده',
    title: 'مهمونی لغو شد',
    body: 'این حمایت لغو شد و مبلغی ثبت نشده. هر وقت خواستی، دوباره سراغ یه چای برمی‌گردیم.',
  },
};

const toneClasses = {
  success: 'border-success/30 bg-success/10 text-success',
  info: 'border-sage/40 bg-sage/15 text-sage-strong',
  error: 'border-error/30 bg-error/10 text-error',
  muted: 'border-line bg-paper-2 text-ink-muted',
} as const;

const statusBadges: Record<DonationStatus, string | null> = {
  paid: null,
  demo: 'آزمایشی',
  pending: 'در انتظار',
  failed: 'ناموفق',
  canceled: 'لغو شده',
};

export function PaymentResult({donationId}: {donationId: string}) {
  const [donation, setDonation] = useState<DonationView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    donationsApi
      .get(donationId)
      .then((response) => {
        if (!cancelled) setDonation(response.donation);
      })
      .catch((reason) => {
        if (!cancelled) {
          setError(reason instanceof ApiError ? reason.message : 'این حمایت پیدا نشد.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [donationId]);

  const refresh = () => window.location.reload();

  if (loading) {
    return (
      <PaymentShell>
        <div
          className="animate-pulse rounded-card border border-line bg-paper-2/60 p-8"
          role="status"
          aria-live="polite"
        >
          <div className="mx-auto size-12 rounded-full bg-paper-3" />
          <div className="mx-auto mt-5 h-6 w-52 rounded bg-paper-3" />
          <div className="mx-auto mt-3 h-4 w-full rounded bg-paper-3" />
          <div className="mx-auto mt-2 h-4 w-2/3 rounded bg-paper-3" />
          <div className="mt-8 h-24 rounded bg-paper-3" />
          <span className="sr-only">داریم وضعیت حمایت رو می‌گیریم...</span>
        </div>
      </PaymentShell>
    );
  }

  if (error || !donation) {
    return (
      <PaymentShell>
        <div className="result-in rounded-card border border-error/25 bg-error/5 p-6 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-error/10 text-error">
            <Icon name="info" size={24} />
          </span>
          <h1 className="mt-4 text-xl font-extrabold text-ink">نتیجه پیدا نشد</h1>
          <p className="mt-2 text-sm leading-7 text-ink-muted">
            {error ?? 'این حمایت وجود نداره یا لینکش معتبر نیست.'}
          </p>
          <a href="/" className={buttonClass({variant: 'primary', size: 'md', className: 'mt-5'})}>
            برگشت به سایت
          </a>
        </div>
      </PaymentShell>
    );
  }

  const presentation = presentations[donation.status];
  const isRealPayment = donation.status === 'paid';
  const statusBadge = statusBadges[donation.status];

  return (
    <PaymentShell>
      <div className="result-in rounded-card border border-line bg-paper p-5 shadow-[0_22px_60px_-48px_rgba(48,37,31,0.55)] sm:p-8">
        <div className="text-center">
          <span
            className={`mx-auto flex size-14 items-center justify-center rounded-full border ${toneClasses[presentation.tone]}`}
          >
            <Icon name={presentation.icon} size={28} strokeWidth={2} />
          </span>
          <p className="mt-4 text-[0.68rem] font-bold text-ink-soft">{presentation.eyebrow}</p>
          <h1 className="mt-1 text-2xl font-extrabold text-ink">{presentation.title}</h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-ink-muted">
            {presentation.body}
          </p>
        </div>

        <div className="mt-6 rounded-[8px] border border-line bg-cream/70 p-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[0.68rem] font-semibold text-ink-soft">
              {isRealPayment ? 'مبلغ حمایت' : 'مبلغ'}
            </p>
            {statusBadge && (
              <span className="rounded-full border border-line bg-paper-2/60 px-2 py-0.5 text-[0.6rem] font-semibold text-ink-soft">
                {statusBadge}
              </span>
            )}
          </div>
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

        {isRealPayment && (
          <p className="mt-4 flex items-start gap-2 rounded-[8px] border border-success/20 bg-success/5 p-3 text-[0.72rem] leading-5 text-success">
            <Icon name="lock" size={14} className="mt-0.5 shrink-0" />
            این وضعیت فقط بعد از تأیید سمت سرور با درگاه نمایش داده می‌شه؛ برگشتن به سایت به‌تنهایی
            مدرک پرداخت نیست.
          </p>
        )}

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {donation.status === 'pending' ? (
            <Button type="button" size="lg" onClick={refresh} className="w-full sm:flex-1">
              <Icon name="refresh" size={17} />
              تازه‌کردن وضعیت
            </Button>
          ) : (
            <a
              href="/"
              className={buttonClass({variant: 'primary', size: 'lg', className: 'w-full sm:flex-1'})}
            >
              برگشت به سایت
            </a>
          )}

          {isRealPayment ? (
            <a
              href="/#books"
              className={buttonClass({
                variant: 'secondary',
                size: 'lg',
                className: 'w-full sm:flex-1',
              })}
            >
              دیدن کتاب‌ها
            </a>
          ) : donation.status === 'pending' ? (
            <a
              href="/"
              className={buttonClass({
                variant: 'secondary',
                size: 'lg',
                className: 'w-full sm:flex-1',
              })}
            >
              برگشت به سایت
            </a>
          ) : (
            <a
              href="/#support"
              className={buttonClass({
                variant: 'secondary',
                size: 'lg',
                className: 'w-full sm:flex-1',
              })}
            >
              یه بار دیگه امتحان کن
            </a>
          )}
        </div>
      </div>
    </PaymentShell>
  );
}
