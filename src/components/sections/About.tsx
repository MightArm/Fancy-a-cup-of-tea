import {about} from '@/content/site';
import {team, teamNote} from '@/content/team';
import {useReducedMotion} from '@/hooks/useReducedMotion';
import {useReveals} from '@/hooks/useReveals';
import {cn} from '@/lib/cn';
import {Icon} from '@/components/ui/Icon';
import {SectionHeading} from '@/components/ui/SectionHeading';

const toneClasses = {
  tea: 'border-tea/25 bg-tea-soft text-tea-strong',
  sage: 'border-sage/35 bg-sage/15 text-sage-strong',
  ink: 'border-line bg-paper-2 text-ink',
} as const;

export function About() {
  const reduced = useReducedMotion();
  const ref = useReveals<HTMLElement>(!reduced);

  return (
    <section
      ref={ref}
      id="about"
      aria-labelledby="about-title"
      className="section-pad border-b border-line/60 bg-paper-2/50"
    >
      <div className="wrap">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <div>
            <SectionHeading
              id="about-title"
              eyebrow={about.eyebrow}
              title={about.heading}
            />

            <div className="mt-8 space-y-5" data-reveal>
              {about.paragraphs.map((paragraph, index) => (
                <p
                  key={paragraph.slice(0, 24)}
                  className={cn(
                    'max-w-2xl leading-8 text-ink-muted',
                    index === 0 ? 'text-[1.08rem] text-ink' : 'text-[0.98rem]',
                  )}
                >
                  {paragraph}
                </p>
              ))}
            </div>

            <div
              data-reveal
              className="mt-8 flex max-w-2xl items-start gap-2.5 border-t border-dashed border-line pt-4 text-xs leading-6 text-ink-soft"
            >
              <Icon name="info" size={15} className="mt-1 shrink-0 text-tea" />
              <p>{about.placeholderNote}</p>
            </div>
          </div>

          <aside className="space-y-5" data-reveal>
            <div className="rounded-card border border-line bg-paper p-6 shadow-[0_18px_45px_-40px_rgba(48,37,31,0.5)] sm:p-7">
              <h3 className="text-sm font-extrabold text-ink">چند چیز دربارهٔ این پروژه</h3>
              <dl className="mt-4 divide-y divide-line/80">
                {about.facts.map((fact) => (
                  <div key={fact.label} className="grid gap-1 py-3 first:pt-0 last:pb-0">
                    <dt className="text-[0.7rem] font-semibold text-ink-soft">{fact.label}</dt>
                    <dd className="text-sm leading-7 text-ink">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-card border border-line bg-paper/70 p-6 sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-extrabold text-ink">تیم ما</h3>
                <span className="rounded-full border border-line bg-paper px-2.5 py-0.5 text-[0.62rem] font-semibold text-ink-soft">
                  جای معرفی
                </span>
              </div>

              <ul className="mt-4 divide-y divide-line/80">
                {team.map((member) => (
                  <li key={member.role} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                    <span
                      className={cn(
                        'flex size-9 shrink-0 items-center justify-center rounded-full border text-sm font-extrabold',
                        toneClasses[member.tone],
                      )}
                      aria-hidden="true"
                    >
                      {member.mark}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-bold text-ink">{member.role}</span>
                      <span className="mt-0.5 block text-xs leading-5 text-ink-soft">
                        {member.note}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>

              <p className="mt-4 border-t border-dashed border-line pt-3 text-[0.68rem] leading-5 text-ink-soft">
                {teamNote}
              </p>
            </div>

            <p className="flex items-start gap-2 px-1 text-xs leading-6 text-ink-soft">
              <Icon name="heart" size={14} className="mt-1 shrink-0 text-tea" />
              حمایت از ما یعنی ادامهٔ همین قصه‌ها؛ با یه چای و کلی دلگرمی.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
