import type {ReactNode} from 'react';
import {cn} from '@/lib/cn';

type SectionHeadingProps = {
  id?: string;
  eyebrow: string;
  title: string;
  intro?: string;
  aside?: ReactNode;
  align?: 'start' | 'center';
  className?: string;
  reveal?: boolean;
};

export function SectionHeading({
  id,
  eyebrow,
  title,
  intro,
  aside,
  align = 'start',
  className,
  reveal = true,
}: SectionHeadingProps) {
  return (
    <div
      data-reveal={reveal ? '' : undefined}
      className={cn(
        'flex flex-col gap-6 md:flex-row md:items-end md:justify-between',
        align === 'center' && 'md:flex-col md:items-center md:text-center',
        className,
      )}
    >
      <div className={cn('max-w-3xl', align === 'center' && 'mx-auto text-center')}>
        <p
          className={cn(
            'flex items-center gap-3 text-[0.78rem] font-bold text-tea-strong',
            align === 'center' && 'justify-center',
          )}
        >
          <span aria-hidden="true" className="h-px w-7 bg-tea/60" />
          {eyebrow}
        </p>
        <h2
          id={id}
          className="mt-3 text-[clamp(1.8rem,4.2vw,3.2rem)] leading-[1.28] font-extrabold text-ink"
        >
          {title}
        </h2>
        {intro && <p className="mt-5 max-w-2xl text-[1rem] leading-8 text-ink-muted">{intro}</p>}
      </div>
      {aside && <div className="max-w-sm shrink-0 text-sm leading-7 text-ink-soft">{aside}</div>}
    </div>
  );
}
