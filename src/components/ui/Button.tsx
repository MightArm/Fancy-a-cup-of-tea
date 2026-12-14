import type {ButtonHTMLAttributes} from 'react';
import {cn} from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'soft' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

export function buttonClass({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: Variant;
  size?: Size;
  className?: string;
} = {}) {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-[6px] font-semibold transition-[background-color,border-color,color,transform,box-shadow] duration-200 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 disabled:active:translate-y-0',
    size === 'sm' && 'px-3.5 py-2 text-sm',
    size === 'md' && 'px-5 py-2.5 text-sm',
    size === 'lg' && 'px-6 py-3.5 text-base',
    variant === 'primary' && 'bg-tea-strong text-cream hover:bg-ink',
    variant === 'secondary' && 'border border-line bg-paper text-ink hover:border-tea/60 hover:bg-cream',
    variant === 'soft' && 'bg-tea-soft text-tea-strong hover:bg-[#e4d0b7]',
    variant === 'ghost' && 'text-ink-muted hover:bg-paper-2 hover:text-ink',
    className,
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
};

export function Button({variant = 'primary', size = 'md', className, type = 'button', ...props}: ButtonProps) {
  return <button type={type} className={buttonClass({variant, size, className})} {...props} />;
}
