import { useEffect, useMemo, useState } from 'react';
import type { GameProps } from '../types';
import { balances, generate } from './generator';
import { Block, CloudPan, MysteryBox } from './art';
import { ChoiceChip, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { m } from '~/i18n/messages';
import { useTween } from '~/lib/useTween';

const t = m.play.scale;
const PIVOT = { x: 160, y: 40 };
const ARM = 100;

function blockGrid(n: number, cx: number, baseY: number, startOffset = 0) {
  const s = 14;
  const perRow = 5;
  return Array.from({ length: n }, (_, i) => {
    const k = i + startOffset;
    const row = Math.floor(k / perRow);
    const col = k % perRow;
    return { x: cx - (perRow * (s + 2)) / 2 + col * (s + 2), y: baseY - (row + 1) * (s + 2) };
  });
}

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [guess, setGuess] = useState<number | null>(null);
  const [tried, setTried] = useState<number[]>([]);
  const [solved, setSolved] = useState(false);

  const tilt = guess === null || solved ? 0 : Math.max(-10, Math.min(10, (p.boxes * guess + p.extra - p.right) * 2.5));
  const angle = useTween(tilt, 700);

  useEffect(() => {
    if (guess === null || solved) return;
    const id = window.setTimeout(() => setGuess(null), 1500); // the box glides back to "?"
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
  // Positive tilt = left side heavier = left end goes down.
  const left = { x: PIVOT.x - ARM * Math.cos(rad), y: PIVOT.y + ARM * Math.sin(rad) };
  const right = { x: PIVOT.x + ARM * Math.cos(rad), y: PIVOT.y - ARM * Math.sin(rad) };
  const panDrop = 100;
  const label = guess !== null ? String(guess) : '?';

  const boxW = 34;
  const boxesStart = left.x - (p.boxes * boxW) / 2 + 2;

  return (
    <div className="flex flex-1 flex-col items-center gap-4">
      <Prompt icon={<Icon name="scale" />}>{t.prompt}</Prompt>
      <svg viewBox="0 0 320 250" className="w-full max-w-[420px]" role="img" aria-label={t.scale(p.boxes, p.extra, p.right)}>
        <path d={`M${PIVOT.x} ${PIVOT.y} L${PIVOT.x - 26} 240 H${PIVOT.x + 26} Z`} fill="var(--color-neutral-300)" stroke="var(--ink-mute)" strokeWidth="2" strokeLinejoin="round" />
        {/* strings */}
        <path d={`M${left.x} ${left.y} V${left.y + panDrop - 18}M${right.x} ${right.y} V${right.y + panDrop - 18}`} stroke="var(--ink-mute)" strokeWidth="1.6" />
        <line x1={left.x} y1={left.y} x2={right.x} y2={right.y} stroke="var(--ink-soft)" strokeWidth="5" strokeLinecap="round" />
        <circle cx={PIVOT.x} cy={PIVOT.y} r="7" fill="var(--color-secondary-400)" stroke="var(--ink-mute)" strokeWidth="1.5" />
        {/* left pan: boxes then extra blocks */}
        <g>
          {Array.from({ length: p.boxes }, (_, i) => (
            <MysteryBox key={i} x={boxesStart + i * boxW} y={left.y + panDrop - 50} label={label} glow={solved} />
          ))}
          {blockGrid(p.extra, left.x, left.y + panDrop - 52).map((b, i) => (
            <Block key={i} x={b.x} y={b.y} />
          ))}
          <CloudPan x={left.x} y={left.y + panDrop} />
        </g>
        <g>
          {blockGrid(p.right, right.x, right.y + panDrop - 18).map((b, i) => (
            <Block key={i} x={b.x} y={b.y} />
          ))}
          <CloudPan x={right.x} y={right.y + panDrop} />
        </g>
      </svg>
      <p className="font-display text-[22px] font-bold tabular-nums text-[var(--ink)]" aria-hidden="true">
        {p.boxes > 1 ? `${p.boxes} × ` : ''}
        <span className="rounded-md bg-[var(--color-accent-300)] px-2 text-[var(--ink)]">{solved ? p.x : '?'}</span>
        {p.extra ? ` + ${p.extra}` : ''} = {p.right}
      </p>
      <div className="flex flex-wrap justify-center gap-3" role="group" aria-label={t.prompt}>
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
