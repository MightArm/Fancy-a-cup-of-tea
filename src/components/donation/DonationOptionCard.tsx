import type {DonationCategory} from '@shared/donation';
import {formatToman} from '@/lib/format';
import {cn} from '@/lib/cn';
import {Icon, type IconName} from '@/components/ui/Icon';

const iconMap: Record<DonationCategory['icon'], IconName> = {
  candy: 'candy',
  tea: 'tea',
  cake: 'cake',
  book: 'book',
};

const tintMap: Record<DonationCategory['icon'], string> = {
  candy: 'bg-tea-soft text-tea-strong',
  tea: 'bg-sage/15 text-sage-strong',
  cake: 'bg-tea/10 text-tea-strong',
  book: 'bg-paper-3 text-ink',
};

type Props = {
  category: DonationCategory;
  selected: boolean;
  onSelect: () => void;
};

export function DonationOptionCard({category, selected, onSelect}: Props) {
  return (
    <label
      data-selected={selected}
      className={cn(
        'group relative flex min-h-[9.75rem] cursor-pointer flex-col justify-between rounded-card border bg-paper p-4 transition-[border-color,background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-tea/50 focus-within:ring-2 focus-within:ring-tea-strong/35 focus-within:ring-offset-2 focus-within:ring-offset-paper-2 sm:p-5',
        selected
          ? 'border-tea-strong bg-tea-soft/40 shadow-[0_12px_30px_-24px_rgba(48,37,31,0.55)]'
          : 'border-line',
      )}
    >
      <input
        type="radio"
        name="donation-category"
        value={category.id}
        checked={selected}
        onChange={onSelect}
        className="sr-only"
      />

      <span
        className={cn(
          'absolute top-3 end-3 flex size-5 items-center justify-center rounded-full border transition-colors',
          selected
            ? 'border-tea-strong bg-tea-strong text-cream'
            : 'border-line bg-cream text-transparent',
        )}
        aria-hidden="true"
      >
        <Icon name="check" size={12} strokeWidth={2.4} />
      </span>

      <div>
        <span
          className={cn(
            'flex size-10 items-center justify-center rounded-[8px]',
            tintMap[category.icon],
          )}
          aria-hidden="true"
        >
          <Icon name={iconMap[category.icon]} size={21} />
        </span>
        <h3 className="mt-3 text-[0.95rem] leading-6 font-extrabold text-ink">
          {category.title}
        </h3>
        <p className="mt-0.5 text-[0.72rem] leading-5 text-ink-soft">{category.subtitle}</p>
      </div>

      <p className="mt-4 text-sm font-bold tabular-nums text-tea-strong">
        {formatToman(category.amountToman)}
      </p>
    </label>
  );
}
