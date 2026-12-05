import { useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { generate, HEX, RAINBOW, type Colour } from './generator';
import { Blob, RainbowArc } from './art';
import { ChoiceChip, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { animate } from '~/lib/motion';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.colour;
const name = (c: Colour) => t.names[c] ?? c;

/** Two overlapping circles. When `merged`, they slide together and the overlap shows the mix. */
function Circles({ a, b, overlap, light, merged, unknownB }: { a: Colour; b: Colour; overlap?: Colour; light: boolean; merged: boolean; unknownB?: boolean }) {
  const gap = merged ? 34 : 50;
  const r = 50;
  const ax = 100 - gap;
  const bx = 100 + gap;
  return (
    <svg viewBox="0 0 200 130" className={cn('w-full max-w-[320px]', merged && 'qg-glow')} aria-hidden="true">
      {light && <rect x="0" y="0" width="200" height="130" rx="18" fill="#141526" />}
      <defs>
        <clipPath id="cm-a"><circle cx={ax} cy="65" r={r} style={{ transition: 'cx 700ms ease' }} /></clipPath>
      </defs>
      <circle cx={ax} cy="65" r={r} fill={HEX[a]} opacity={light ? 0.95 : 0.92} style={{ transition: 'cx 700ms ease' }} />
      {unknownB ? (
        <circle cx={bx} cy="65" r={r} fill="var(--surface)" fillOpacity="0.5" stroke="var(--ink-mute)" strokeWidth="2.5" strokeDasharray="7 6" />
      ) : (
        <circle cx={bx} cy="65" r={r} fill={HEX[b]} opacity={light ? 0.95 : 0.92} style={{ transition: 'cx 700ms ease' }} />
      )}
      {overlap && merged && (
        <circle cx={bx} cy="65" r={r} fill={HEX[overlap]} clipPath="url(#cm-a)" className="qg-fade-up" />
      )}
      {unknownB && <text x={bx + 12} y="76" textAnchor="middle" fontSize="30" fontWeight="700" fill="var(--ink-soft)" className="font-display">?</text>}
    </svg>
  );
}

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [tried, setTried] = useState<Colour[]>([]);
  const [solved, setSolved] = useState(false);
  const [filled, setFilled] = useState(0);
  const refs = useRef(new Map<Colour, HTMLButtonElement>());

  if (p.mode === 'rainbow') {
    const tap = (c: Colour) => {
      if (solved) return;
      if (c === RAINBOW[filled]) {
        const n = filled + 1;
        setFilled(n);
        if (n === RAINBOW.length) {
          setSolved(true);
          onSolved();
        }
      } else {
        animate(refs.current.get(c) ?? null, [{ opacity: 1 }, { opacity: 0.5 }, { opacity: 1 }], { duration: 500 });
      }
    };
    return (
      <div className="flex flex-1 flex-col items-center gap-4">
        <Prompt icon={<Icon name="palette" />}>{filled === 0 ? t.rainbow : t.rainbowNext}</Prompt>
        <div className={cn('w-full flex justify-center', solved && 'qg-glow')}>
          <RainbowArc filled={filled} />
        </div>
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={t.rainbow}>
          {p.tray.filter((c) => RAINBOW.indexOf(c) >= filled).map((c) => (
            <button key={c} ref={(el) => { if (el) refs.current.set(c, el); }} type="button" onClick={() => tap(c)} aria-label={name(c)}
              className="flex h-16 w-16 items-center justify-center rounded-[var(--radius-md)] border border-[var(--hairline)] bg-[var(--surface)] shadow-[var(--shadow-sm)]">
              <Blob colour={c} size={44} />
            </button>
          ))}
        </div>
      </div>
    );
  }

  const light = p.medium === 'light';
  const choose = (c: Colour) => {
    if (solved) return;
    if (c === p.answer) {
      setSolved(true);
      onSolved();
    } else setTried((x) => [...x, c]);
  };

  return (
    <div className="flex flex-1 flex-col items-center gap-4">
      <Prompt icon={<Icon name="palette" />}>{p.mode === 'mix' ? t.mix : t.missing}</Prompt>
      <p className="sr-only">
        {p.mode === 'mix' ? t.sum(name(p.a), name(p.b), '?') : t.sum(name(p.a), '?', name(p.result))}
      </p>
      {p.mode === 'mix' ? (
        <Circles a={p.a} b={p.b} overlap={p.answer} light={light} merged={solved} />
      ) : (
        <>
          <Circles a={p.a} b={solved ? p.answer : p.a} overlap={p.result} light={light} merged={solved} unknownB={!solved} />
          <div className="flex items-center gap-2 font-display text-[18px] font-semibold text-[var(--ink-soft)]" aria-hidden="true">
            <span className="text-[26px]">=</span>
            <span className="inline-block h-14 w-14 rounded-full border border-[var(--hairline)] shadow-[var(--shadow-sm)]" style={{ background: HEX[p.result] }} />
          </div>
        </>
      )}
      <div className="flex flex-wrap justify-center gap-3" role="group" aria-label={p.mode === 'mix' ? t.mix : t.missing}>
        {p.choices.map((c) => (
          <ChoiceChip key={c} onClick={() => choose(c)} aria-label={name(c)} className={cn('flex-col gap-1 px-3 py-2 text-[15px]', light && 'bg-[#1f2033] text-white')}
            state={solved && c === p.answer ? 'correct' : tried.includes(c) ? 'tried' : 'idle'}
            disabled={solved && c !== p.answer}>
            <Blob colour={c} size={44} />
            {level > 1 && <span className="font-sans font-medium">{name(c).replace(' light', '')}</span>}
          </ChoiceChip>
        ))}
      </div>
    </div>
  );
}
