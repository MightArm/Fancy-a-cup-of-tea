import type {HTMLAttributes, ReactNode} from 'react';
import {cn} from '@/lib/cn';
import {Icon} from './Icon';

export function fieldA11y(
  id: string,
  state: {error?: string; hint?: string},
): {
  id: string;
  'aria-invalid': boolean | undefined;
  'aria-describedby': string | undefined;
} {
  const describedBy = state.error
    ? `${id}-error`
    : state.hint
      ? `${id}-hint`
      : undefined;
  return {
    id,
    'aria-invalid': state.error ? true : undefined,
    'aria-describedby': describedBy,
  };
}

type FormFieldProps = {
  id: string;
  label: string;
  optional?: boolean;
  hint?: string;
  error?: string;
  counter?: string;
  children: ReactNode;
  className?: string;
};

export function FormField({
  id,
  label,
  optional,
  hint,
  error,
  counter,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}
          {optional && <span className="ms-2 text-xs font-normal text-ink-soft">اختیاری</span>}
        </label>
        {counter && <span className="text-[0.7rem] tabular-nums text-ink-soft">{counter}</span>}
      </div>
      {children}
      <div className="min-h-5 text-[0.78rem] leading-5">
        {error ? (
          <p id={`${id}-error`} className="flex items-start gap-1.5 text-error" role="alert">
            <Icon name="info" size={14} className="mt-0.5 shrink-0" />
            {error}
          </p>
        ) : (
          hint && (
            <p id={`${id}-hint`} className="text-ink-soft">
              {hint}
            </p>
          )
        )}
      </div>
    </div>
  );
}

export const inputClass =
  'w-full rounded-[6px] border border-line bg-paper px-3.5 py-2.5 text-[0.95rem] text-ink placeholder:text-ink-soft/70 transition-colors outline-none focus:border-tea focus:bg-cream aria-[invalid=true]:border-error';

export function FieldNote({children, ...props}: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className="text-[0.78rem] leading-5 text-ink-soft" {...props}>
      {children}
    </p>
  );
}
