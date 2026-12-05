import { useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { fits, generate, isSolved, sum, type Coin } from './generator';
import { CoinArt, coinFace } from './art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { animate } from '~/lib/motion';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.coin;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  // Each coin in the jar keeps its own id, so taking one out doesn't re-animate the others.
  const [jar, setJar] = useState<{ id: number; c: Coin }[]>([]);
  const nextId = useRef(0);
  const [note, setNote] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  const trayRefs = useRef(new Map<Coin, HTMLButtonElement>());
  const coins = jar.map((x) => x.c);
  const total = sum(coins);

  const settle = (nextJar: { id: number; c: Coin }[]) => {
    setJar(nextJar);
    const next = nextJar.map((x) => x.c);
    if (isSolved(p, next)) {
      setSolved(true);
      setNote(null);
      onSolved();
    } else if (p.mode === 'fewest' && sum(next) === p.target) setNote(t.fewer);
    else setNote(null);
  };

  const drop = (c: Coin) => {
    if (solved) return;
    if (!fits(coins, c, p.target)) {
      // Too much: the coin hops up and glides back to the tray.
      animate(trayRefs.current.get(c) ?? null, [{ transform: 'translateY(0)' }, { transform: 'translateY(-18px)' }, { transform: 'translateY(0)' }], {
        duration: 520,
        easing: 'cubic-bezier(.3,.7,.3,1)',
      });
      setNote(t.tooMuch);
      return;
    }
    playSound('tap');
    settle([...jar, { id: nextId.current++, c }]);
  };

  const takeOut = (id: number) => {
    if (solved) return;
    settle(jar.filter((x) => x.id !== id));
  };

  const prompt = p.mode === 'change' ? t.change : p.mode === 'fewest' ? t.fewest(t.money(p.target)) : t.make(t.money(p.target));

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="drop" />}>{prompt}</Prompt>
      {p.mode === 'change' && (
        <p className="rounded-full bg-[var(--surface)]/80 px-4 py-2 text-center text-[16px] font-medium text-[var(--ink-soft)] shadow-[var(--shadow-sm)]">
          {t.costs(t.money(p.price!), t.money(p.paid!))}
        </p>
      )}

      <div className="flex w-full max-w-[300px] flex-col items-center">
        <div className="h-3 w-2/3 rounded-full bg-[var(--color-neutral-300)]" aria-hidden="true" />
        <div
          role="group"
          aria-label={t.jar}
          className={cn(
            'flex min-h-[190px] w-full flex-wrap content-end items-end justify-center gap-0.5 rounded-t-[18px] rounded-b-[44px] border-[3px] border-[var(--ink-mute)]/50 bg-[var(--surface)]/45 p-3',
            solved && 'qg-glow border-[var(--color-success-300)]',
          )}
        >
          {jar.map(({ id, c }) => (
            <button key={id} type="button" aria-label={t.takeOut(coinFace(c))} onClick={() => takeOut(id)}
              className="qg-fade-up flex h-14 w-14 items-center justify-center rounded-full">
              <CoinArt value={c} />
            </button>
          ))}
        </div>
        <p className="mt-2 text-[16px] font-semibold text-[var(--ink-soft)]" aria-live="polite">
          {t.inJar(t.money(total))}
        </p>
      </div>

      <p className="min-h-6 text-center text-[15px] text-[var(--ink-soft)]" role="status">{note}</p>

      <div className={cn('grid w-full max-w-[320px] gap-2', 'grid-cols-4')} role="group" aria-label={t.tray}>
        {p.coins.map((c) => (
          <button
            key={c}
            ref={(el) => {
              if (el) trayRefs.current.set(c, el);
            }}
            type="button"
            aria-label={t.coin(coinFace(c))}
            disabled={solved}
            onClick={() => drop(c)}
            className="flex h-16 items-center justify-center rounded-[var(--radius-md)] bg-[var(--surface)]/70 shadow-[var(--shadow-sm)] active:scale-[0.96]"
          >
            <CoinArt value={c} className="h-14 w-14" />
          </button>
        ))}
      </div>
    </div>
  );
}
