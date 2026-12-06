import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '~/lib/utils';
import { m } from '~/i18n/messages';
import { prefersReducedMotion } from '~/lib/motion';
import { useNight } from '../store';
import { focusDefault, topLayer } from './useFocusGrid';
import { sides, TEAM_COLORS, timerLeft, type TimerState } from '../core/state';
import { nightSound } from '../core/sound';

const t = m.night;

/**
 * A focus layer: the screen, or a panel over it. The remote only moves inside the top layer.
 * When `focusKey` changes (new question, new phase) focus jumps to the layer's default button.
 */
export function Layer({ focusKey, className, children, label }: { focusKey?: string; className?: string; children: ReactNode; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const root = el.closest<HTMLElement>('.night');
    if (topLayer(root) === el) focusDefault(el);
  }, [focusKey]);
  return (
    <div ref={ref} data-layer="" className={className} aria-label={label} role={label ? 'region' : undefined}>
      {children}
    </div>
  );
}

type Variant = 'primary' | 'soft' | 'ghost' | 'team';

export function NButton({
  children,
  onClick,
  variant = 'soft',
  autoFocus,
  className,
  disabled,
  label,
  pressed,
  color,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: Variant;
  /** This screen's most likely next action: focused by default. */
  autoFocus?: boolean;
  className?: string;
  disabled?: boolean;
  label?: string;
  pressed?: boolean;
  color?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={pressed}
      data-autofocus={autoFocus ? '' : undefined}
      style={color ? { background: color, color: '#14102a' } : undefined}
      className={cn(
        'n-btn',
        variant === 'primary' && 'bg-[var(--n-accent)] text-[#2a1a06]',
        variant === 'soft' && 'bg-[var(--n-elevated)] text-[var(--n-ink)]',
        variant === 'ghost' && 'bg-transparent text-[var(--n-ink-soft)]',
        pressed && 'bg-[var(--n-ink)] text-[var(--n-bg)]',
        className,
      )}
    >
      {children}
    </button>
  );
}

/** A row of pill choices (never a dropdown). */
export function Pills<T extends string | number>({
  label,
  value,
  options,
  onChange,
  render,
}: {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (v: T) => void;
  render?: (v: T) => string;
}) {
  return (
    <div className="flex flex-col gap-[1vh]" role="group" aria-label={label}>
      <span className="n-sm font-medium text-[var(--n-ink-mute)]">{label}</span>
      <div className="flex flex-wrap gap-[0.8vw]">
        {options.map((o) => (
          <NButton key={String(o)} pressed={o === value} autoFocus={o === value} onClick={() => onChange(o)} className="min-h-[max(7vh,40px)]">
            {render ? render(o) : String(o)}
          </NButton>
        ))}
      </div>
    </div>
  );
}

/** Minus and plus buttons around a number. `steps` like [1] or [5, 10]. */
export function Stepper({
  label,
  value,
  onChange,
  steps = [1],
  min = 0,
  max = 999,
  color,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  steps?: number[];
  min?: number;
  max?: number;
  color?: string;
}) {
  const down = [...steps].reverse();
  return (
    <div className="flex items-center gap-[0.8vw]" role="group" aria-label={label}>
      {down.map((d) => (
        <NButton key={`-${d}`} label={`${label} ${t.minus(d)}`} disabled={value - d < min} onClick={() => onChange(Math.max(min, value - d))}>
          {t.minus(d)}
        </NButton>
      ))}
      <span
        className="n-lg min-w-[3.2ch] text-center font-display font-bold tabular-nums"
        style={color ? { color } : undefined}
        aria-live="polite"
      >
        {value}
      </span>
      {steps.map((d) => (
        <NButton key={`+${d}`} label={`${label} ${t.plus(d)}`} disabled={value + d > max} onClick={() => onChange(Math.min(max, value + d))}>
          {t.plus(d)}
        </NButton>
      ))}
    </div>
  );
}

/** Counts up (or down) to the new value in about 600 ms. */
export function useCountUp(value: number) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    const start = from.current;
    if (start === value || prefersReducedMotion()) {
      from.current = value;
      setShown(value);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 600);
      const v = Math.round(start + (value - start) * (1 - (1 - k) ** 3));
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(step);
      else from.current = value;
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      from.current = value;
    };
  }, [value]);
  return shown;
}

export function teamName(nameIndex: number) {
  return t.teamNames[nameIndex % t.teamNames.length]!;
}

function ScorePill({ name, score, color, active }: { name: string; score: number; color: string; active?: boolean }) {
  const shown = useCountUp(score);
  return (
    <div
      className="n-sm flex items-center gap-[0.6vw] rounded-full bg-[var(--n-sunken)] py-[0.6vh] pr-[1.2vw] pl-[0.6vw]"
      style={active ? { boxShadow: `0 0 0 3px ${color}` } : undefined}
    >
      <span className="h-[1.6vw] min-h-3 w-[1.6vw] min-w-3 rounded-full" style={{ background: color }} aria-hidden="true" />
      <span className="max-w-[14vw] truncate text-[var(--n-ink-soft)]">{name}</span>
      <span className="font-display font-bold tabular-nums">{shown}</span>
    </div>
  );
}

/** The evening's scores, always visible (hidden when playing without teams). */
export function ScorePills({ active }: { active?: number }) {
  const { s } = useNight();
  if (!s.teamsOn) return null;
  return (
    <div className="flex flex-wrap justify-end gap-[0.6vw]" aria-label={t.scoresTitle}>
      {Array.from({ length: s.teamCount }, (_, i) => (
        <ScorePill key={i} name={teamName(s.teamNames[i]!)} score={s.scores[i]!} color={TEAM_COLORS[i]!} active={active === i} />
      ))}
    </div>
  );
}

/** Thick bar in the active team's colour across the top of the screen. */
export function TurnBar({ team }: { team: number | null }) {
  const { s } = useNight();
  if (team === null || !s.teamsOn || sides(s) < 2) return null;
  return <div className="fixed inset-x-0 top-0 z-10 h-[1.6vh] min-h-2 transition-colors" style={{ background: TEAM_COLORS[team] }} aria-hidden="true" />;
}

/** Re-renders a few times a second while a timer runs; calls onEnd once at zero. */
export function useTimer(timer: TimerState | null, onEnd: () => void) {
  const { s } = useNight();
  const [, force] = useState(0);
  const endRef = useRef(onEnd);
  useEffect(() => {
    endRef.current = onEnd;
  });
  const lastTick = useRef(-1);
  useEffect(() => {
    if (!timer || timer.startedAt === null) return;
    const id = window.setInterval(() => {
      const left = timerLeft(timer);
      const sec = Math.ceil(left / 1000);
      if (sec <= 5 && sec > 0 && sec !== lastTick.current) {
        lastTick.current = sec;
        nightSound(s.sound, 'tick');
      }
      if (left <= 0) {
        window.clearInterval(id);
        nightSound(s.sound, 'end');
        endRef.current();
      }
      force((n) => n + 1);
    }, 200);
    return () => window.clearInterval(id);
  }, [timer, s.sound]);
  return timer ? timerLeft(timer) : 0;
}

/** Ring timer: accent colour, turning to the danger tone in the last 5 seconds. */
export function TimerRing({ timer, onEnd, size = '14vw' }: { timer: TimerState; onEnd: () => void; size?: string }) {
  const left = useTimer(timer, onEnd);
  const sec = Math.ceil(left / 1000);
  const frac = timer.totalMs ? left / timer.totalMs : 0;
  const R = 44;
  const C = 2 * Math.PI * R;
  const late = sec <= 5;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size, minWidth: 72, minHeight: 72 }} role="timer" aria-label={`${sec}`}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={R} fill="none" stroke="var(--n-sunken)" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r={R}
          fill="none"
          stroke={late ? 'var(--n-danger)' : 'var(--n-accent)'}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - frac)}
          style={{ transition: 'stroke-dashoffset 200ms linear, stroke 300ms' }}
        />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center font-display font-bold tabular-nums"
        style={{ fontSize: `calc(${size} * 0.34)`, color: late ? 'var(--n-danger)' : 'var(--n-ink)' }}
      >
        {sec}
      </span>
    </div>
  );
}

/** Bottom bar: this moment's actions as buttons, plus one line of what the arrows do. */
export function ControlBar({ hint, children, onPause }: { hint: string; children?: ReactNode; onPause?: () => void }) {
  return (
    <div className="mt-[2vh] flex shrink-0 items-center gap-[1.2vw]">
      <div className="flex flex-1 flex-wrap items-center gap-[1.2vw]">{children}</div>
      <span className="n-sm hidden text-right text-[var(--n-ink-mute)] min-[700px]:block">{hint}</span>
      {onPause && (
        <NButton variant="ghost" onClick={onPause} label={t.pause}>
          <PauseIcon />
          <span className="max-[900px]:hidden">{t.pause}</span>
        </NButton>
      )}
    </div>
  );
}

export function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[1.4em] w-[1.4em]" aria-hidden="true">
      <rect x="6" y="5" width="4" height="14" rx="1.5" fill="currentColor" />
      <rect x="14" y="5" width="4" height="14" rx="1.5" fill="currentColor" />
    </svg>
  );
}

/** A dimmed sheet over the screen holding one panel card. */
export function PanelSheet({ children, label, wide }: { children: ReactNode; label: string; wide?: boolean }) {
  return (
    <Layer className="absolute inset-0 z-20 flex items-center justify-center bg-[rgba(10,10,22,0.72)]" label={label} focusKey={label}>
      <div className={cn('n-card n-reveal flex max-h-[90vh] flex-col gap-[3vh] overflow-y-auto p-[4vh_4vw]', wide ? 'w-[86vw]' : 'w-[min(70vw,1300px)]')}>
        {children}
      </div>
    </Layer>
  );
}
