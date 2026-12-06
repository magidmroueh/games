import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { airTime, generate, jumpHeight, world } from './generator';
import { Hopper, LOOK, WorldDisc } from './art';
import { ChoiceChip, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { prefersReducedMotion } from '~/lib/motion';
import { cn } from '~/lib/utils';
import type { WorldId } from '~/content/space.types';
import { m } from '~/i18n/messages';

const t = m.play.gravityHop;
const W = 300;
const H = 300;
const GROUND = 256;
const EARTH_PX = 30;
/** A jump on Earth lasts this long on screen; other worlds scale by 1/g, so the Moon's takes about 5 s. */
const EARTH_MS = 900;
const MAX_GUESS = 220;
const START_GUESS = 60;

type Phase = 'predict' | 'jumping' | 'answer';

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const columns: WorldId[] = p.kind === 'order' ? p.worlds : [p.reference, p.world];
  const guessing: WorldId[] = p.kind === 'order' ? p.worlds : [p.world];
  const known: WorldId[] = p.kind === 'order' ? [] : [p.reference];
  const colW = W / columns.length;

  const [guess, setGuess] = useState<Partial<Record<WorldId, number>>>(() => Object.fromEntries(guessing.map((w) => [w, START_GUESS])));
  const [phase, setPhase] = useState<Phase>('predict');
  const [elapsed, setElapsed] = useState(0);
  const [jumped, setJumped] = useState(false);
  const [solved, setSolved] = useState(false);
  const [tried, setTried] = useState<string[]>([]);
  const [picked, setPicked] = useState<WorldId[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const dragCol = useRef<WorldId | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const longest = Math.max(...columns.map((w) => airTime(w, EARTH_MS)));

  useEffect(() => {
    if (phase !== 'jumping') return;
    if (prefersReducedMotion()) {
      setElapsed(longest);
      setPhase('answer');
      return;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const e = now - start;
      setElapsed(Math.min(e, longest));
      if (e < longest) raf = requestAnimationFrame(tick);
      else setPhase('answer');
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, longest]);

  const jump = () => {
    setElapsed(0);
    setJumped(true);
    setPhase('jumping');
  };

  const canGuess = phase === 'predict';
  const setFromPointer = (e: React.PointerEvent, w: WorldId) => {
    const r = svgRef.current!.getBoundingClientRect();
    const y = ((e.clientY - r.top) / r.height) * H;
    setGuess((g) => ({ ...g, [w]: Math.max(0, Math.min(MAX_GUESS, GROUND - y)) }));
  };

  const solve = () => {
    setSolved(true);
    setNote(null);
    onSolved();
  };

  const offset = (w: WorldId) => {
    const T = airTime(w, EARTH_MS);
    const k = Math.min(1, elapsed / T);
    return jumpHeight(w, EARTH_PX) * 4 * k * (1 - k);
  };
  const peakShown = (w: WorldId) => known.includes(w) || (jumped && elapsed >= airTime(w, EARTH_MS) / 2);

  let prompt: string;
  let icon: 'arrowUp' | 'question' = 'arrowUp';
  if (phase !== 'answer' && !solved) prompt = t.guess;
  else {
    icon = 'question';
    prompt = p.kind === 'compare' ? t.higherOrLower(world(p.world).inSentence) : p.kind === 'order' ? t.highestFirst : t.howManyTimes;
  }

  const done =
    p.kind === 'compare'
      ? t.doneCompare(p.answer === 'higher', world(p.world).inSentence)
      : p.kind === 'order'
        ? t.doneOrder
        : t.doneTimes(p.answer, world(p.world).inSentence);

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name={icon} />}>{prompt}</Prompt>

      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className={cn('w-full max-w-[420px] touch-none select-none rounded-[var(--radius-md)]', solved && 'qg-glow')}
        role="group" aria-label={t.scene(columns.map((w) => world(w).name))}
        onPointerDown={(e) => {
          if (!canGuess) return;
          const r = svgRef.current!.getBoundingClientRect();
          const col = columns[Math.min(columns.length - 1, Math.floor(((e.clientX - r.left) / r.width) * columns.length))]!;
          if (!guessing.includes(col)) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          dragCol.current = col;
          setFromPointer(e, col);
        }}
        onPointerMove={(e) => {
          if (dragCol.current && canGuess) setFromPointer(e, dragCol.current);
        }}
        onPointerUp={() => (dragCol.current = null)}
        onPointerCancel={() => (dragCol.current = null)}
      >
        {columns.map((w, i) => {
          const x0 = i * colW;
          const cx = x0 + colW / 2;
          const look = LOOK[w];
          const h = jumpHeight(w, EARTH_PX);
          const g = guess[w];
          const name = world(w).name;
          return (
            <g key={w}>
              <rect x={x0} y={0} width={colW} height={H} fill={look.sky} />
              {w === 'moon' && [[0.2, 30], [0.7, 18], [0.45, 70], [0.85, 110], [0.15, 150]].map(([fx, y]) => (
                <circle key={`${fx}-${y}`} cx={x0 + fx! * colW} cy={y} r="1.3" fill="#ffffff" opacity="0.8" />
              ))}
              <rect x={x0} y={GROUND} width={colW} height={H - GROUND} fill={look.ground} />
              <rect x={x0} y={GROUND} width={colW} height={3} fill={look.edge} />
              {w === 'jupiter' && <path d={`M${x0} ${GROUND + 14}h${colW}M${x0} ${GROUND + 28}h${colW}`} stroke={look.edge} strokeWidth="3" opacity="0.7" />}
              {i > 0 && <line x1={x0} x2={x0} y1={0} y2={H} stroke="var(--surface)" strokeWidth="2" />}
              {/* World badge in the ground; names from level 2 (aria-label always). */}
              <g transform={`translate(${level > 1 ? x0 + 13 : cx} ${GROUND + 22})`} aria-hidden="true"><WorldDisc id={w} r={level > 1 ? 8 : 10} /></g>
              {level > 1 && (
                <text x={x0 + 24} y={GROUND + 27} fontSize="11.5" fontWeight="700" fill={look.ink} fontFamily="Quicksand, system-ui, sans-serif" aria-hidden="true">{name}</text>
              )}
              {/* The real jump height, once seen (or given). */}
              {peakShown(w) && (
                <g aria-hidden="true">
                  <line x1={x0 + 6} x2={x0 + colW - 6} y1={GROUND - h} y2={GROUND - h} stroke={w === 'moon' ? '#ffffff' : '#33405c'} strokeWidth="2.5" strokeLinecap="round" />
                  <g transform={`translate(${x0 + 11} ${GROUND - h})`} opacity="0.45"><Hopper /></g>
                </g>
              )}
              {/* The child's guess. */}
              {g !== undefined && (
                <g role="slider" tabIndex={canGuess ? 0 : -1} aria-label={t.guessLabel(name)} aria-valuemin={0} aria-valuemax={MAX_GUESS}
                  aria-valuenow={Math.round(g)} aria-valuetext={t.guessValue(Math.round(g / EARTH_PX * 10) / 10)} aria-readonly={!canGuess}
                  className={cn('outline-none', canGuess && 'cursor-ns-resize')}
                  onKeyDown={(e) => {
                    if (!canGuess) return;
                    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') setGuess((x) => ({ ...x, [w]: Math.min(MAX_GUESS, (x[w] ?? 0) + 10) }));
                    else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') setGuess((x) => ({ ...x, [w]: Math.max(0, (x[w] ?? 0) - 10) }));
                    else if (e.key === 'Enter') jump();
                    else return;
                    e.preventDefault();
                  }}>
                  <line x1={x0 + 6} x2={x0 + colW - 6} y1={GROUND - g} y2={GROUND - g} stroke="#e07a3f" strokeWidth="2.5" strokeDasharray="6 5" strokeLinecap="round" />
                  {canGuess && (
                    <g transform={`translate(${x0 + colW - 16} ${GROUND - g})`}>
                      <circle r="11" fill="#e07a3f" />
                      <path d="M-4 -2l4-4 4 4M-4 2l4 4 4-4" fill="none" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  )}
                </g>
              )}
              <g transform={`translate(${cx} ${GROUND - offset(w)})`} aria-hidden="true"><Hopper /></g>
            </g>
          );
        })}
      </svg>

      {p.kind === 'order' && <p className="max-w-[300px] text-center text-[13px] text-[var(--ink-mute)]">{t.noGround}</p>}

      {!solved && (
        <button type="button" onClick={jump} disabled={phase === 'jumping'} aria-label={jumped ? t.jumpAgain : t.jump}
          className={cn('inline-flex items-center justify-center rounded-full shadow-[var(--shadow-sm)] transition-opacity disabled:opacity-40',
            jumped ? 'h-14 w-14 border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-soft)]' : 'h-16 w-16 bg-[var(--action)] text-[var(--ink-on-primary)]')}>
          <Icon name={jumped ? 'repeat' : 'play'} className="h-7 w-7" />
        </button>
      )}

      {(phase === 'answer' || solved) && p.kind === 'compare' && (
        <div className="flex justify-center gap-3" role="group" aria-label={t.choices}>
          {(['higher', 'lower'] as const).map((c) => (
            <ChoiceChip key={c} aria-label={c === 'higher' ? t.higher(world(p.reference).inSentence) : t.lower(world(p.reference).inSentence)}
              state={solved && c === p.answer ? 'correct' : tried.includes(c) ? 'tried' : 'idle'} disabled={solved && c !== p.answer}
              onClick={() => (c === p.answer ? solve() : setTried((x) => [...x, c]))} className="w-20">
              <Icon name={c === 'higher' ? 'arrowUp' : 'arrowDown'} className="h-8 w-8" />
            </ChoiceChip>
          ))}
        </div>
      )}

      {(phase === 'answer' || solved) && p.kind === 'times' && (
        <div className="flex justify-center gap-2" role="group" aria-label={t.choices}>
          {p.choices.map((c) => (
            <ChoiceChip key={c} aria-label={t.timesLabel(c)} className="min-w-16 tabular-nums"
              state={solved && c === p.answer ? 'correct' : tried.includes(String(c)) ? 'tried' : 'idle'} disabled={solved && c !== p.answer}
              onClick={() => (c === p.answer ? solve() : setTried((x) => [...x, String(c)]))}>
              {t.times(c)}
            </ChoiceChip>
          ))}
        </div>
      )}

      {(phase === 'answer' || solved) && p.kind === 'order' && (
        <div className="flex justify-center gap-1.5" role="group" aria-label={t.choices}>
          {p.worlds.map((w) => {
            const n = picked.indexOf(w);
            return (
              <button key={w} type="button" aria-label={n >= 0 ? t.pickedLabel(world(w).name, n + 1) : world(w).name} disabled={solved || n >= 0}
                onClick={() => {
                  if (w === p.answer[picked.length]) {
                    const next = [...picked, w];
                    setPicked(next);
                    setNote(null);
                    if (next.length === p.answer.length) solve();
                  } else setNote(t.lookAgain);
                }}
                className={cn('relative flex h-16 w-[64px] flex-col items-center justify-center rounded-[var(--radius-md)] border-2 border-[var(--hairline)] bg-[var(--surface)] shadow-[var(--shadow-sm)]',
                  n >= 0 && 'border-[var(--color-success-300)] bg-[var(--color-success-100)]')}>
                <svg viewBox="-14 -14 28 28" width={28} height={28} aria-hidden="true"><WorldDisc id={w} r={12} /></svg>
                <span className="text-[12px] font-semibold text-[var(--ink)]">{world(w).name}</span>
                {n >= 0 && (
                  <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[var(--action)] text-[13px] font-bold text-[var(--ink-on-primary)]" aria-hidden="true">{n + 1}</span>
                )}
              </button>
            );
          })}
        </div>
      )}

      <p className="min-h-6 max-w-[300px] text-center text-[15px] text-[var(--ink-soft)]" role="status">
        {solved ? done : note}
      </p>
    </div>
  );
}
