import { useEffect, useRef } from 'react';
import { Card, Eyebrow, Title } from './ui';
import { Icon } from './icons';
import { m } from '~/i18n/messages';
import { useProgress } from '~/lib/useProgress';
import { useThemePreference, type ThemePreference } from '~/lib/theme';
import { LEVELS } from '~/lib/rng';
import { cn } from '~/lib/utils';
import { GAMES } from '~/games/registry';

/** Small gear for grown-ups. A normal tap opens settings. */
export function GearButton({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      aria-label={open ? m.settings.close : m.settings.gearLabel}
      aria-expanded={open}
      onClick={onToggle}
      className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-[var(--ink-mute)] hover:text-[var(--ink-soft)]"
    >
      <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
        <Icon name={open ? 'close' : 'gear'} className="h-5 w-5" />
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

export function SettingsPanel({ gameId }: { gameId?: string }) {
  const { state, levelFor, setLevel, setSound } = useProgress();
  const { preference, setPreference } = useThemePreference();
  const ref = useRef<HTMLDivElement>(null);
  // On a game screen show just that game's level; free-play games have none.
  const levelGames = GAMES.filter((g) => !g.meta.freePlay && (!gameId || g.meta.id === gameId));
  useEffect(() => {
    ref.current?.focus();
  }, []);

  return (
    <Card className="qg-fade-up flex flex-col gap-5 outline-none" ref={ref} tabIndex={-1} aria-labelledby="settings-title">
      <div className="flex items-center justify-between">
        <Title id="settings-title" className="text-[22px]">
          {m.settings.title}
        </Title>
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

      {levelGames.length > 0 && (
        <div className="flex flex-col gap-3">
          <Eyebrow>{gameId ? m.settings.level : m.settings.levels}</Eyebrow>
          {levelGames.map((g) => (
            <div key={g.meta.id} className="flex flex-col gap-1.5">
              {!gameId && <span className="text-[14px] font-medium text-[var(--ink-soft)]">{m.games[g.meta.id]?.title}</span>}
              <Segmented<number>
                label={m.games[g.meta.id]?.title ?? g.meta.id}
                value={levelFor(g.meta.id)}
                onChange={(v) => setLevel(g.meta.id, v as 1 | 2 | 3)}
                options={LEVELS.map((l) => ({ value: l, label: m.settings.levelAges[l - 1] ?? String(l) }))}
              />
            </div>
          ))}
        </div>
      )}

      <p className="text-[13px] text-[var(--ink-mute)]">{m.settings.privacy}</p>
    </Card>
  );
}
