import { useEffect, useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { balances, generate, tilt, type Item, type Side } from './generator';
import { Block, CloudPan, MysteryItem, TenBar } from './art';
import { ChoiceChip, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { m } from '~/i18n/messages';
import { useTween } from '~/lib/useTween';

const t = m.play.scale;
const PIVOT = { x: 160, y: 34 };
const ARM = 100;
const DROP = 128;

/** Contents of one pan, stacked upward from its floor at (cx, floor). */
function PanLoad({ side, item, cx, floor, label, glow }: { side: Side; item: Item; cx: number; floor: number; label: string; glow: boolean }) {
  const parts: React.ReactNode[] = [];
  let top = floor;
  if (side.items) {
    const w = 44;
    const start = cx - (side.items * w) / 2 + 1;
    for (let i = 0; i < side.items; i++)
      parts.push(<MysteryItem key={`i${i}`} item={item} x={start + i * w} y={floor - 42} label={label} glow={glow} />);
    top -= 46;
  }
  const tens = Math.floor(side.blocks / 10);
  const ones = side.blocks % 10;
  for (let i = 0; i < ones; i++) {
    const row = Math.floor(i / 5);
    const col = i % 5;
    parts.push(<Block key={`b${i}`} x={cx - 40 + col * 16} y={top - (row + 1) * 16} />);
  }
  top -= Math.ceil(ones / 5) * 16;
  for (let i = 0; i < tens; i++) parts.push(<TenBar key={`t${i}`} x={cx - 40} y={top - (i + 1) * 16} />);
  return <g>{parts}</g>;
}

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [guess, setGuess] = useState<number | null>(null);
  const [tried, setTried] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);
  const itemName = t.items[p.item] ?? p.item;

  // An empty "?" weighs nothing, so the scale starts tipped toward the heavier side.
  const diff = tilt(p, guess ?? 0);
  const angle = useTween(Math.max(-12, Math.min(12, diff * 2)), 900);

  useEffect(() => {
    if (guess === null || solved) return;
    const id = window.setTimeout(() => setGuess(null), 1800); // the guess lifts off again, softly
    return () => window.clearTimeout(id);
  }, [guess, solved]);

  const choose = (c: number) => {
    if (solved) return;
    setGuess(c);
    if (balances(p, c)) {
      setSolved(true);
      onSolved();
    } else setTried((x) => [...x, c]);
  };

  const rad = (angle * Math.PI) / 180;
  const left = { x: PIVOT.x - ARM * Math.cos(rad), y: PIVOT.y + ARM * Math.sin(rad) };
  const right = { x: PIVOT.x + ARM * Math.cos(rad), y: PIVOT.y - ARM * Math.sin(rad) };
  const label = guess !== null ? String(guess) : '?';
  const state = diff === 0 ? t.level : diff > 0 ? t.leftDown : t.rightDown;

  const side = (s: Side) =>
    `${s.items ? `${s.items > 1 ? `${s.items} × ` : ''}${solved ? p.x : '?'}` : ''}${s.items && s.blocks ? ' + ' : ''}${s.blocks || (s.items ? '' : '0')}`;

  return (
    <div className="flex flex-1 flex-col items-center gap-4">
      <Prompt icon={<Icon name="scale" />}>{t.prompt(itemName)}</Prompt>
      <svg viewBox="0 0 320 262" className="w-full max-w-[420px]" role="img"
        aria-label={t.scale(t.side(p.left.items, itemName, p.left.blocks), t.side(p.right.items, itemName, p.right.blocks), state)}>
        <path d={`M${PIVOT.x} ${PIVOT.y} L${PIVOT.x - 26} 256 H${PIVOT.x + 26} Z`} fill="var(--color-neutral-300)" stroke="var(--ink-mute)" strokeWidth="2" strokeLinejoin="round" />
        <path d={`M${left.x} ${left.y} V${left.y + DROP - 16}M${right.x} ${right.y} V${right.y + DROP - 16}`} stroke="var(--ink-mute)" strokeWidth="1.6" />
        <line x1={left.x} y1={left.y} x2={right.x} y2={right.y} stroke="var(--ink-soft)" strokeWidth="5" strokeLinecap="round" />
        <circle cx={PIVOT.x} cy={PIVOT.y} r="7" fill="var(--color-secondary-400)" stroke="var(--ink-mute)" strokeWidth="1.5" />
        <CloudPan x={left.x} y={left.y + DROP} />
        <CloudPan x={right.x} y={right.y + DROP} />
        <PanLoad side={p.left} item={p.item} cx={left.x} floor={left.y + DROP - 12} label={label} glow={solved} />
        <PanLoad side={p.right} item={p.item} cx={right.x} floor={right.y + DROP - 12} label={label} glow={solved} />
      </svg>
      <p className="font-display text-[22px] font-bold tabular-nums text-[var(--ink)]" aria-hidden="true">
        {side(p.left)} {diff === 0 ? '=' : diff > 0 ? '>' : '<'} {side(p.right)}
      </p>
      <div className="flex flex-wrap justify-center gap-3" role="group" aria-label={t.prompt(itemName)}>
        {p.choices.map((c) => (
          <ChoiceChip key={c} onClick={() => choose(c)} className="min-w-20 tabular-nums"
            state={solved && c === p.x ? 'correct' : tried.includes(c) ? 'tried' : 'idle'}
            disabled={solved && c !== p.x}>
            {c}
          </ChoiceChip>
        ))}
      </div>
    </div>
  );
}
