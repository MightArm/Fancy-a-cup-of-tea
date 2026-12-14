import {contact, contactLinks} from '@/content/site';
import {useReducedMotion} from '@/hooks/useReducedMotion';
import {useReveals} from '@/hooks/useReveals';
import {SectionHeading} from '@/components/ui/SectionHeading';
import {Icon, type IconName} from '@/components/ui/Icon';

const emailLink = contactLinks.find((link) => link.id === 'email')!;

const iconMap: Record<(typeof contactLinks)[number]['id'], IconName> = {
  telegram: 'telegram',
  instagram: 'instagram',
  email: 'mail',
};

export function Contact() {
  const reduced = useReducedMotion();
  const ref = useReveals<HTMLElement>(!reduced);

  return (
    <section
      ref={ref}
      id="contact"
      aria-labelledby="contact-title"
      className="section-pad bg-paper-2/40"
    >
      <div className="wrap">
        <SectionHeading
          id="contact-title"
          eyebrow={contact.eyebrow}
          title={contact.heading}
          intro={contact.intro}
          aside={
            <p className="border-s-2 border-tea/35 ps-4 text-xs leading-6 text-ink-soft">
              {contact.placeholderNote}
            </p>
          }
        />

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {contactLinks.map((link, index) => (
            <a
              key={link.id}
              data-reveal
              style={{transitionDelay: `${index * 70}ms`}}
              href={link.href}
              {...(link.id !== 'email'
                ? {target: '_blank', rel: 'noopener noreferrer'}
                : {})}
              className="group relative flex min-h-32 flex-col justify-between rounded-card border border-line bg-paper p-5 transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-tea/50"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex size-10 items-center justify-center rounded-[8px] bg-tea-soft text-tea-strong">
                  <Icon name={iconMap[link.id]} size={20} />
                </span>
                {link.placeholder && (
                  <span className="rounded-full border border-line bg-paper-2/70 px-2 py-0.5 text-[0.6rem] font-semibold text-ink-soft">
                    نمونه
                  </span>
                )}
              </div>

              <div className="mt-5">
                <p className="text-sm font-extrabold text-ink">{link.label}</p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  {link.id === 'email' ? (
                    <bdi dir="ltr" className="text-xs text-ink-muted">
                      {link.value}
                    </bdi>
                  ) : (
                    <span className="text-xs text-ink-muted">{link.value}</span>
                  )}
                  <Icon
                    name={link.id === 'email' ? 'arrow-left' : 'external'}
                    size={14}
                    className="shrink-0 text-tea transition-transform duration-200 group-hover:-translate-x-0.5"
                  />
                </div>
              </div>
            </a>
          ))}
        </div>

        <div
          data-reveal
          className="mt-6 flex flex-col gap-4 rounded-card border border-line bg-paper/70 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
        >
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-sage/15 text-sage-strong">
              <Icon name="book" size={18} />
            </span>
            <div>
              <p className="text-sm font-extrabold text-ink">{contact.ctaLabel}</p>
              <p className="mt-1 text-sm leading-6 text-ink-muted">{contact.ctaBody}</p>
            </div>
          </div>
          <a
            href={emailLink.href}
            className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-tea-strong transition-colors hover:text-ink"
          >
            برای ما بنویس
            <Icon name="arrow-left" size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
