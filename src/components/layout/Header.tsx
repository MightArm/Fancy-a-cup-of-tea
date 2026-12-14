import {useEffect, useRef, useState} from 'react';
import {nav, site} from '@/content/site';
import {useActiveSection} from '@/hooks/useActiveSection';
import {cn} from '@/lib/cn';
import {buttonClass} from '@/components/ui/Button';
import {Icon} from '@/components/ui/Icon';
import {Logo} from '@/components/ui/Logo';

const SECTION_IDS = nav.map((item) => item.href.slice(1));

export function Header() {
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const active = useActiveSection(SECTION_IDS);

  const close = (returnFocus = false) => {
    setOpen(false);
    if (returnFocus) toggleRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close(true);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) close();
    };
    const onResize = () => {
      if (window.matchMedia('(min-width: 768px)').matches) close();
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('resize', onResize);

    // Move focus into the menu for keyboard users, once it is mounted.
    const raf = requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLElement>('a, button')?.focus();
    });

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(raf);
    };
  }, [open]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 border-b border-line/80 bg-paper"
    >
      <div className="wrap flex h-16 items-center justify-between gap-4 md:h-[4.5rem]">
        <a
          href="#top"
          onClick={() => close()}
          className="rounded-sm"
          aria-label={`${site.name} — رفتن به بالای صفحه`}
        >
          <Logo />
        </a>

        <nav aria-label="ناوبری اصلی" className="hidden items-center gap-1 md:flex">
          {nav.map((item) => {
            const id = item.href.slice(1);
            const isActive = active === id;
            return (
              <a
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'location' : undefined}
                className={cn(
                  'relative px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:text-ink',
                  isActive && 'text-ink',
                )}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute inset-x-3 -bottom-0.5 h-px origin-center bg-tea transition-transform duration-200',
                    isActive ? 'scale-x-100' : 'scale-x-0',
                  )}
                />
              </a>
            );
          })}
          <a
            href="#support"
            className={buttonClass({
              variant: 'primary',
              size: 'sm',
              className: 'ms-3',
            })}
          >
            <Icon name="cup" size={15} />
            مهمونمون کن
          </a>
        </nav>

        <button
          ref={toggleRef}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'بستن منو' : 'باز کردن منو'}
          className="flex size-10 items-center justify-center rounded-[6px] border border-line bg-paper text-ink transition-colors hover:border-tea/60 md:hidden"
        >
          <Icon name={open ? 'close' : 'menu'} size={19} />
        </button>
      </div>

      {open && (
        <div
          ref={panelRef}
          id="mobile-menu"
          className="result-in border-t border-line bg-paper md:hidden"
        >
          <nav aria-label="منوی موبایل" className="wrap py-3">
            <ul className="divide-y divide-line/70">
              {nav.map((item) => {
                const id = item.href.slice(1);
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={() => close()}
                      aria-current={active === id ? 'location' : undefined}
                      className={cn(
                        'flex items-center justify-between py-3.5 text-[0.95rem] font-medium text-ink-muted',
                        active === id && 'text-ink',
                      )}
                    >
                      {item.label}
                      <Icon name="arrow-left" size={16} className="text-tea" />
                    </a>
                  </li>
                );
              })}
            </ul>
            <a
              href="#support"
              onClick={() => close()}
              className={buttonClass({
                variant: 'primary',
                size: 'md',
                className: 'mt-3 w-full',
              })}
            >
              <Icon name="cup" size={16} />
              مهمونمون کن
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
