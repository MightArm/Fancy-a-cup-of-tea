import {contactLinks, footer, nav, site} from '@/content/site';
import {formatJalaliYear} from '@/lib/format';
import {Icon} from '@/components/ui/Icon';
import {Logo} from '@/components/ui/Logo';

const icons = {
  telegram: 'telegram',
  instagram: 'instagram',
  email: 'mail',
} as const;

export function Footer() {
  return (
    <footer className="border-t border-line bg-paper-2/55">
      <div className="wrap py-12 md:py-16">
        <div className="grid gap-10 md:grid-cols-[1.2fr_0.7fr_0.9fr] md:gap-12">
          <div>
            <Logo />
            <p className="mt-5 max-w-sm text-lg font-bold leading-8 text-tea-strong">
              {footer.closing}
            </p>
            <p className="mt-2 max-w-sm text-sm leading-7 text-ink-muted">{footer.note}</p>
          </div>

          <nav aria-label="ناوبری پایین صفحه">
            <h2 className="text-sm font-bold text-ink">{footer.navTitle}</h2>
            <ul className="mt-4 space-y-2.5">
              {nav.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-sm text-ink-muted transition-colors hover:text-tea-strong"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-bold text-ink">{footer.socialTitle}</h2>
            <ul className="mt-4 space-y-2.5">
              {contactLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    {...(link.id !== 'email'
                      ? {target: '_blank', rel: 'noopener noreferrer'}
                      : {})}
                    className="inline-flex items-center gap-2.5 text-sm text-ink-muted transition-colors hover:text-tea-strong"
                  >
                    <Icon name={icons[link.id]} size={16} className="text-tea" />
                    {link.label}
                    {link.id === 'email' && (
                      <bdi dir="ltr" className="text-xs text-ink-soft">
                        {link.value}
                      </bdi>
                    )}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[0.65rem] leading-5 text-ink-soft">{footer.socialNote}</p>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-line pt-5 text-xs text-ink-soft sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {formatJalaliYear()} {site.name} · {footer.copyrightNote}
          </p>
          <p className="flex items-center gap-1.5">
            با کلی چای و کمی حوصله
            <Icon name="heart" size={13} className="text-tea" />
          </p>
        </div>
      </div>
    </footer>
  );
}
