import { useEffect, useMemo, useRef, useState } from 'react';
import { PillButton } from './ui';
import { m } from '~/i18n/messages';
import { adultSum } from '~/lib/playtime';
import { createRng } from '~/lib/rng';

const HOLD_MS = 3000;
const t = m.adult;

/**
 * A small check that a grown-up is here: press and hold for 3 seconds, then answer a
 * two-digit sum. Calm for children who wander in: nothing flashes, nothing is punished.
 */
export function AdultGate({ purpose, onPass, onCancel }: { purpose: string; onPass: () => void; onCancel: () => void }) {
  const [step, setStep] = useState<'hold' | 'sum'>('hold');
  const [progress, setProgress] = useState(0);
  const [seed, setSeed] = useState(() => Date.now());
  const [value, setValue] = useState('');
  const [note, setNote] = useState<string | null>(null);
  const sum = useMemo(() => adultSum(createRng(seed)), [seed]);
  const raf = useRef(0);
  const start = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  useEffect(() => {
    if (step === 'sum') inputRef.current?.focus();
  }, [step]);

  const begin = () => {
    cancelAnimationFrame(raf.current);
    start.current = performance.now();
    const loop = (now: number) => {
      const p = Math.min(1, (now - start.current) / HOLD_MS);
      setProgress(p);
      if (p >= 1) setStep('sum');
      else raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
  };
  const end = () => {
    cancelAnimationFrame(raf.current);
    setProgress((p) => (p >= 1 ? p : 0));
  };

  const check = () => {
    if (Number(value) === sum.answer) return onPass();
    setNote(t.tryAnother);
    setValue('');
    setSeed((s) => s + 1);
  };

  return (
    <div className="flex w-full flex-col items-center gap-3 rounded-[var(--radius-lg)] bg-[var(--surface-sunken)] p-4 text-center" role="group" aria-label={t.title}>
      <p className="text-[15px] font-medium text-[var(--ink)]">{purpose}</p>
      {step === 'hold' ? (
        <button
          type="button"
          className="relative min-h-14 w-full max-w-[280px] overflow-hidden rounded-full border border-[var(--hairline)] bg-[var(--surface)] px-6 font-display text-[17px] font-semibold text-[var(--ink)] shadow-[var(--shadow-sm)] select-none touch-none"
          onPointerDown={begin}
          onPointerUp={end}
          onPointerLeave={end}
          onPointerCancel={end}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault();
              begin();
            }
          }}
          onKeyUp={end}
          onContextMenu={(e) => e.preventDefault()}
        >
          <span aria-hidden="true" className="absolute inset-y-0 left-0 bg-[var(--color-primary-200)]" style={{ width: `${progress * 100}%` }} />
          <span className="relative">{t.hold}</span>
        </button>
      ) : (
        <form
          className="flex flex-wrap items-center justify-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            check();
          }}
        >
          <label htmlFor="adult-sum" className="font-display text-[20px] font-semibold text-[var(--ink)]">
            {sum.a} + {sum.b} =
          </label>
          <input
            ref={inputRef}
            id="adult-sum"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            value={value}
            onChange={(e) => setValue(e.target.value.replace(/\D/g, '').slice(0, 3))}
            className="h-14 w-24 rounded-[var(--radius-md)] border border-[var(--hairline)] bg-[var(--surface)] text-center font-display text-[20px] font-semibold text-[var(--ink)]"
          />
          <PillButton type="submit" disabled={!value}>{t.ok}</PillButton>
        </form>
      )}
      <p className="min-h-5 text-[14px] text-[var(--ink-soft)]" role="status">{note}</p>
      <button type="button" onClick={onCancel} className="min-h-12 px-4 text-[14px] font-medium text-[var(--ink-soft)] underline">
        {t.cancel}
      </button>
    </div>
  );
}
