import { useEffect, useRef, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { m } from '~/i18n/messages';

const HOLD_MS = 2000;
const t = m.night;

/**
 * The way into Game night from the kids' home page: a quiet card at the very bottom that opens
 * only after a 2 second hold (OK on a remote, or press and hold on touch), with a filling ring.
 * A quick tap does nothing, so children don't wander in.
 */
export function NightCard() {
  const navigate = useNavigate();
  const [progress, setProgress] = useState(0);
  const raf = useRef(0);
  const holding = useRef(false);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const begin = () => {
    if (holding.current) return;
    holding.current = true;
    const t0 = performance.now();
    const loop = (now: number) => {
      const p = Math.min(1, (now - t0) / HOLD_MS);
      setProgress(p);
      if (p >= 1) {
        holding.current = false;
        void navigate({ to: '/night' });
      } else raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);
  };
  const end = () => {
    holding.current = false;
    cancelAnimationFrame(raf.current);
    setProgress(0);
  };
  const R = 20;
  const C = 2 * Math.PI * R;
  return (
    <a
      href="/night"
      aria-label={t.homeCardAria}
      onClick={(e) => e.preventDefault()}
      onPointerDown={begin}
      onPointerUp={end}
      onPointerLeave={end}
      onPointerCancel={end}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
          e.preventDefault();
          begin();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === 'Enter' || e.key === ' ') end();
      }}
      onBlur={end}
      className="mt-6 flex select-none items-center gap-4 rounded-[var(--radius-lg)] border border-[var(--hairline)] bg-[#1b1c2a] p-4 text-[#f2f2f7] shadow-[var(--shadow-sm)] [-webkit-touch-callout:none]"
      style={{ touchAction: 'none' }}
    >
      <svg viewBox="0 0 48 48" className="h-14 w-14 shrink-0 -rotate-90" aria-hidden="true">
        <circle cx="24" cy="24" r={R} fill="none" stroke="#3d3f54" strokeWidth="4" />
        <circle cx="24" cy="24" r={R} fill="none" stroke="#e2a848" strokeWidth="4" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - progress)} />
        <path d="M27 17a8 8 0 1 0 4 14 9 9 0 0 1-4-14Z" fill="#e2a848" transform="rotate(90 24 24)" />
      </svg>
      <span className="flex flex-col">
        <span className="font-display text-[18px] font-semibold">{t.homeCard}</span>
        <span className="text-[14px] text-[#c7c8d7]">
          {t.homeCardSub} · {t.homeCardHold}
        </span>
      </span>
    </a>
  );
}
