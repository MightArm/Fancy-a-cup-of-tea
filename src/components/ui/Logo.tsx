import {cn} from '@/lib/cn';
import {site} from '@/content/site';
import {Icon} from './Icon';

export function Logo({className, compact = false}: {className?: string; compact?: boolean}) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-tea-soft text-tea-strong">
        <Icon name="cup" size={19} />
      </span>
      <span className="flex flex-col">
        <span className="text-[0.95rem] leading-5 font-extrabold text-ink">
          {compact ? site.shortName : site.name}
        </span>
        {!compact && <span className="text-[0.62rem] leading-4 text-ink-soft">قصه، چای، ترجمه</span>}
      </span>
    </span>
  );
}
