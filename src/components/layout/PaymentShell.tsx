import type {ReactNode} from 'react';
import {site} from '@/content/site';
import {buttonClass} from '@/components/ui/Button';
import {Icon} from '@/components/ui/Icon';
import {Logo} from '@/components/ui/Logo';

/**
 * پوستهٔ صفحه‌های پرداخت/نتیجه. این صفحه‌ها بخشی از لندینگ نیستند،
 * بنابراین ناوبری کامل سایت را تکرار نمی‌کنند.
 */
export function PaymentShell({children}: {children: ReactNode}) {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b border-line/70 bg-paper">
        <div className="wrap flex h-16 items-center justify-between gap-4">
          <a href="/" className="rounded-sm" aria-label={`${site.name} — برگشت به سایت`}>
            <Logo />
          </a>
          <a
            href="/"
            className={buttonClass({variant: 'ghost', size: 'sm', className: 'gap-1.5'})}
          >
            <Icon name="arrow-right" size={15} />
            برگشت به سایت
          </a>
        </div>
      </header>

      <main className="flex flex-1 items-start justify-center px-4 py-8 sm:items-center sm:py-12">
        <div className="w-full max-w-xl">{children}</div>
      </main>

      <footer className="border-t border-line/70 py-4">
        <p className="wrap text-center text-[0.68rem] leading-5 text-ink-soft">
          {site.name} · این صفحه فقط برای نمایش وضعیت حمایته و اطلاعات کارت بانکی نمی‌خواد.
        </p>
      </footer>
    </div>
  );
}
