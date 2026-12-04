import { useEffect, useRef, useState } from 'react';
import { Card, Eyebrow, Title } from './ui';
import { Icon } from './icons';
import { m } from '~/i18n/messages';
import { useProgress } from '~/lib/useProgress';
import { useThemePreference, type ThemePreference } from '~/lib/theme';
import { LEVELS } from '~/lib/rng';
import { cn } from '~/lib/utils';
import { GAMES } from '~/games/registry';

export const HOLD_MS = 2000;

/**
 * Small gear that only opens after a 2 second press-and-hold, so kids do not
 * wander into settings. A ring fills while holding. Works with touch, mouse
 * and keyboard (hold Enter or Space).
 */
export function LongPressGear({ onOpen }: { onOpen: () => void }) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | null>(null);

  const start = () => {
    if (timer.current !== null) return;
    setHolding(true);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setHolding(false);
      onOpen();
    }, HOLD_MS);
  };
  const cancel = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    setHolding(false);
  };
  useEffect(() => cancel, []);

  const r = 25;
  const c = 2 * Math.PI * r;
  return (
    <button
      type="button"
      aria-label={m.settings.gearLabel}
      title={m.settings.holdHint}
      className="relative inline-flex h-14 w-14 touch-none select-none items-center justify-center rounded-full text-[var(--ink-mute)]"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        start();
      }}
      onPointerUp={cancel}
      onPointerCancel={cancel}
      onPointerLeave={cancel}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
          e.preventDefault();
          start();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === 'Enter' || e.key === ' ') cancel();
      }}
      onBlur={cancel}
    >
      <svg viewBox="0 0 56 56" className="absolute inset-0 h-14 w-14 -rotate-90" aria-hidden="true">
        <circle
          cx="28"
          cy="28"
          r={r}
          fill="none"
          stroke="var(--color-primary-400)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={holding ? 0 : c}
          style={{ transition: holding ? `stroke-dashoffset ${HOLD_MS}ms linear` : 'none' }}
        />
      </svg>
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
        <Icon name="gear" className="h-[18px] w-[18px]" />
      </span>
    </button>
  );
}

function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex rounded-full bg-[var(--surface-sunken)] p-1">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            'min-h-12 flex-1 rounded-full px-3 text-[14px] font-medium transition-colors',
            o.value === value
              ? 'bg-[var(--surface)] text-[var(--ink)] shadow-[var(--shadow-sm)]'
              : 'text-[var(--ink-soft)]',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SettingsPanel({ onClose }: { onClose: () => void }) {
  const { state, levelFor, setLevel, setSound } = useProgress();
  const { preference, setPreference } = useThemePreference();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <Card className="qg-fade-up flex flex-col gap-5 outline-none" ref={ref} tabIndex={-1} aria-labelledby="settings-title">
      <div className="flex items-center justify-between">
        <Title id="settings-title" className="text-[22px]">
          {m.settings.title}
        </Title>
        <button
          type="button"
          onClick={onClose}
          aria-label={m.settings.close}
          className="inline-flex h-14 w-14 items-center justify-center rounded-full text-[var(--ink-soft)] hover:bg-[var(--surface-sunken)]"
        >
          <Icon name="close" className="h-6 w-6" />
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <Eyebrow>{m.settings.theme}</Eyebrow>
        <Segmented<ThemePreference>
          label={m.settings.theme}
          value={preference}
          onChange={setPreference}
          options={[
            { value: 'system', label: m.settings.themeSystem },
            { value: 'light', label: m.settings.themeLight },
            { value: 'dark', label: m.settings.themeDark },
          ]}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Eyebrow>{m.settings.sound}</Eyebrow>
        <Segmented<'on' | 'off'>
          label={m.settings.sound}
          value={state.sound ? 'on' : 'off'}
          onChange={(v) => setSound(v === 'on')}
          options={[
            { value: 'off', label: m.settings.soundOff },
            { value: 'on', label: m.settings.soundOn },
          ]}
        />
      </div>

      <div className="flex flex-col gap-3">
        <Eyebrow>{m.settings.levels}</Eyebrow>
        {GAMES.filter((g) => !g.meta.freePlay).map((g) => (
          <div key={g.meta.id} className="flex flex-col gap-1.5">
            <span className="text-[14px] font-medium text-[var(--ink-soft)]">{m.games[g.meta.id]?.title}</span>
            <Segmented<number>
              label={m.games[g.meta.id]?.title ?? g.meta.id}
              value={levelFor(g.meta.id)}
              onChange={(v) => setLevel(g.meta.id, v as 1 | 2 | 3)}
              options={LEVELS.map((l) => ({ value: l, label: m.settings.levelAges[l - 1] ?? String(l) }))}
            />
          </div>
        ))}
      </div>

      <p className="text-[13px] text-[var(--ink-mute)]">{m.settings.privacy}</p>
    </Card>
  );
}
