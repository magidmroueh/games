import type { ButtonHTMLAttributes, ComponentProps, HTMLAttributes, ReactNode } from 'react';
import { cn } from '~/lib/utils';

export function Card({ className, ...rest }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'rounded-[28px] border border-[var(--hairline)] bg-[var(--surface)] p-[20px_22px_22px] shadow-[var(--shadow-md)]',
        className,
      )}
      {...rest}
    />
  );
}

export function Eyebrow({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn(
        'text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink-mute)]',
        className,
      )}
      {...rest}
    />
  );
}

export function Title({ className, as: Tag = 'h1', ...rest }: HTMLAttributes<HTMLHeadingElement> & { as?: 'h1' | 'h2' }) {
  return (
    <Tag
      className={cn('font-display text-[22px] font-semibold text-[var(--ink)] sm:text-[24px]', className)}
      {...rest}
    />
  );
}

export type ChoiceState = 'idle' | 'correct' | 'tried';

interface ChoiceChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  state?: ChoiceState;
  children: ReactNode;
}

/**
 * Big, friendly answer button (min 56px). A wrong answer just fades softly
 * ("tried") so the child can pick another — never red, never a buzzer.
 */
export function ChoiceChip({ state = 'idle', className, children, disabled, ...rest }: ChoiceChipProps) {
  return (
    <button
      type="button"
      disabled={disabled || state === 'tried'}
      aria-pressed={state === 'correct'}
      className={cn(
        'inline-flex min-h-14 min-w-14 items-center justify-center gap-2 rounded-[var(--radius-lg)] border-2 px-4 py-2 font-display text-[20px] font-semibold transition-[opacity,background-color,border-color,transform] duration-500',
        'border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow-sm)] active:scale-[0.97]',
        state === 'correct' &&
          'qg-glow border-[var(--color-success-300)] bg-[var(--color-success-100)] text-[var(--ink)]',
        state === 'tried' && 'opacity-40 shadow-none',
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

interface PillButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'soft';
}

export function PillButton({ variant = 'primary', className, type = 'button', ...rest }: PillButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-14 items-center justify-center gap-2 rounded-full px-6 font-display text-[18px] font-semibold transition-colors duration-200 disabled:opacity-40',
        variant === 'primary' &&
          'bg-[var(--action)] text-[var(--ink-on-primary)] shadow-[var(--shadow-sm)] hover:bg-[var(--action-hover)]',
        variant === 'soft' &&
          'border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow-sm)] hover:bg-[var(--surface-sunken)]',
        className,
      )}
      {...rest}
    />
  );
}

/** One short instruction line, always with an icon. */
export function Prompt({ icon, children, className }: { icon: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'flex items-center justify-center gap-2.5 text-center font-display text-[20px] font-semibold text-[var(--ink)]',
        className,
      )}
      aria-live="polite"
    >
      <span aria-hidden="true" className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface)]/80 text-[var(--color-primary-600)] shadow-[var(--shadow-sm)]">
        {icon}
      </span>
      <span>{children}</span>
    </div>
  );
}
