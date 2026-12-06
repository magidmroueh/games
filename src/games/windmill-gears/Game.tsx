import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { fmtTurns, generate, initialState, isSolved, nextSafeMove, ratio, spinOf, type GearHint, type GearState } from './generator';
import { Blades, GEAR_FILL, gearPath, R_PER_TOOTH, SpinArrow } from './art';
import { ChoiceChip, PillButton, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { usePuzzle } from '~/lib/puzzle';
import { prefersReducedMotion } from '~/lib/motion';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.gears;
const SECONDS_PER_TURN = 2.6;

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const { state, move, hint, solved } = usePuzzle<GearState, GearHint>({
    initial: initialState,
    nextSafeMove: (s) => nextSafeMove(p, s),
    solved: (s) => isSolved(p, s),
  });
  const [turns, setTurns] = useState(0); // turns of the first gear so far
  const [running, setRunning] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  useEffect(() => {
    if (solved) onSolved();
  }, [solved, onSolved]);

  // Layout: each gear meshes with the last, in a gentle zigzag.
  const layout = useMemo(() => {
    const pos: { x: number; y: number; phi: number }[] = [{ x: 0, y: 0, phi: 0 }];
    for (let i = 1; i < p.teeth.length; i++) {
      const phi = i % 2 ? 0.35 : -0.35;
      const d = (p.teeth[i - 1]! + p.teeth[i]!) * R_PER_TOOTH;
      pos.push({ x: pos[i - 1]!.x + d * Math.cos(phi), y: pos[i - 1]!.y + d * Math.sin(phi), phi });
    }
    const pad = 8;
    const xs = pos.flatMap((q, i) => [q.x - p.teeth[i]! * R_PER_TOOTH - pad, q.x + p.teeth[i]! * R_PER_TOOTH + pad]);
    const ys = pos.flatMap((q, i) => [q.y - p.teeth[i]! * R_PER_TOOTH - pad - 10, q.y + p.teeth[i]! * R_PER_TOOTH + pad + (p.question === 'turns' ? 12 : 0)]);
    return { pos, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)] };
  }, [p]);

  // Angles from real ratios: neighbours turn opposite ways, speed ∝ 1/teeth; meshing phase keeps teeth in gaps.
  const angles = useMemo(() => {
    const a: number[] = [(p.first === 'cw' ? 1 : -1) * turns * Math.PI * 2];
    for (let i = 1; i < p.teeth.length; i++) {
      const phi = layout.pos[i]!.phi;
      a.push(phi + Math.PI + Math.PI / p.teeth[i]! - (a[i - 1]! - phi) * (p.teeth[i - 1]! / p.teeth[i]!));
    }
    return a;
  }, [p, turns, layout]);

  const target = p.question === 'turns' ? p.firstTurns : 1.5;
  const go = () => {
    if (running || solved || state.picked === null) return;
    const picked = state.picked;
    const start = turns;
    const finish = () => {
      setRunning(false);
      if (picked === p.answer) {
        playSound('correct');
        move((s) => ({ ...s, solvedRun: true }));
        setNote(null);
      } else {
        move((s) => ({ ...s, tried: [...s.tried, picked], picked: null }));
        setNote(t.lookAgain);
      }
    };
    setRunning(true);
    setNote(null);
    if (prefersReducedMotion()) {
      setTurns(start + target);
      return finish();
    }
    const t0 = performance.now();
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / 1000 / (SECONDS_PER_TURN * target));
      setTurns(start + target * k);
      if (k < 1) raf.current = requestAnimationFrame(step);
      else finish();
    };
    raf.current = requestAnimationFrame(step);
  };

  const label = (c: string) =>
    p.question === 'direction' ? (c === 'cw' ? t.cw : t.ccw) : p.question === 'speed' ? t.speeds[c as 'faster'] : t.turnsLabel(fmtTurns(Number(c)));
  const last = p.teeth.length - 1;
  const firstDone = turns;
  const lastDone = turns * ratio(p.teeth, last);

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="repeat" />}>{p.question === 'direction' ? t.direction : p.question === 'speed' ? t.speed : t.turns}</Prompt>
      {p.question === 'turns' && <p className="text-center text-[16px] font-medium text-[var(--ink-soft)]">{t.firstTurns(p.firstTurns)}</p>}
      <svg viewBox={layout.box.join(' ')} className={cn('w-full max-w-[400px]', solved && 'qg-glow')} style={{ maxHeight: 260 }} role="img"
        aria-label={t.scene(p.teeth.length, p.question === 'direction' ? '' : p.teeth.join(', '), p.first === 'cw' ? t.cw : t.ccw)}>
        {layout.pos.map((q, i) => (
          <g key={i} transform={`translate(${q.x} ${q.y})`}>
            <path d={gearPath(p.teeth[i]!, angles[i]!)} fill={GEAR_FILL[i % GEAR_FILL.length]} stroke="var(--ink-soft)" strokeWidth={0.9} strokeLinejoin="round" />
            <circle r={p.teeth[i]! * R_PER_TOOTH * 0.42} fill="var(--surface)" stroke="var(--ink-soft)" strokeWidth={0.7} />
            {i === 0 ? (
              <Blades size={p.teeth[0]! * R_PER_TOOTH * 0.8} angle={angles[0]!} />
            ) : p.question !== 'direction' ? (
              <text y={3.6} textAnchor="middle" fontSize={10} fontWeight={700} fill="var(--ink)" fontFamily="Quicksand, system-ui, sans-serif">{p.teeth[i]}</text>
            ) : null}
            {i === 0 && <SpinArrow cw={p.first === 'cw'} r={p.teeth[0]! * R_PER_TOOTH + 7} />}
            {hint?.kind === 'trace' && hint.gear === i && <SpinArrow className="qg-hint" cw={spinOf(p.first, i) === 'cw'} r={p.teeth[i]! * R_PER_TOOTH + 7} />}
            {i === 0 && p.question !== 'direction' && (
              <text y={p.teeth[0]! * R_PER_TOOTH + 13} textAnchor="middle" fontSize={8.5} fontWeight={600} fill="var(--ink-soft)" fontFamily="Inter, system-ui, sans-serif">{t.teeth(p.teeth[0]!)}</text>
            )}
            {p.question === 'turns' && (i === 0 || i === last) && (running || state.tried.length > 0 || solved) && (
              <text y={p.teeth[i]! * R_PER_TOOTH + (i === 0 ? 23 : 13)} textAnchor="middle" fontSize={9} fontWeight={700} fill="var(--color-accent-600)" fontFamily="Inter, system-ui, sans-serif">
                {t.count(fmtTurns(Math.floor((i === 0 ? firstDone : lastDone) * 2 + 1e-6) / 2 || 0))}
              </text>
            )}
          </g>
        ))}
      </svg>
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label={t.choices}>
        {p.choices.map((c) => (
          <ChoiceChip key={c} aria-label={label(c)} onClick={() => !running && !solved && move((s) => ({ ...s, picked: c }))}
            state={solved && c === p.answer ? 'correct' : state.tried.includes(c) ? 'tried' : 'idle'}
            disabled={running || (solved && c !== p.answer)}
            className={cn('min-w-24', state.picked === c && 'border-[var(--color-primary-500)] bg-[var(--color-primary-100)]',
              hint?.kind === 'eliminate' && hint.choice === c && 'qg-hint border-dotted border-[var(--ink-mute)]')}>
            {p.question === 'direction' ? (
              <svg viewBox="-16 -16 32 32" className="h-9 w-9" aria-hidden="true"><circle r="6" fill="var(--hairline)" /><SpinArrow cw={c === 'cw'} r={11} /></svg>
            ) : (
              <span className="text-[18px]">{label(c)}</span>
            )}
          </ChoiceChip>
        ))}
      </div>
      <p className="min-h-6 text-center text-[15px] text-[var(--ink-soft)]" role="status">{solved ? t.right : note}</p>
      {!solved && (
        <PillButton onClick={go} disabled={running || state.picked === null}>
          <Icon name="play" />
          {t.go}
        </PillButton>
      )}
    </div>
  );
}
