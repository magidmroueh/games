import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { canTie, generate, isSolved, type KitePuzzle } from './generator';
import { KiteArt, STRING_COLOURS } from './art';
import { Picture } from '../letter-pond/art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { prefersReducedMotion } from '~/lib/motion';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.rhymeKites;

interface Pt {
  x: number;
  y: number;
}

/** A string that was not tied: it slides softly back into the kite it came from. */
function Retract({ from, to, onDone }: { from: Pt; to: Pt; onDone: () => void }) {
  const [k, setK] = useState(1);
  const done = useRef(onDone);
  useEffect(() => {
    if (prefersReducedMotion()) {
      done.current();
      return;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const q = Math.min(1, (now - start) / 420);
      setK(1 - (1 - Math.pow(1 - q, 3)));
      if (q < 1) raf = requestAnimationFrame(tick);
      else done.current();
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <line x1={from.x} y1={from.y} x2={from.x + (to.x - from.x) * k} y2={from.y + (to.y - from.y) * k} stroke="var(--ink-mute)" strokeWidth="2" strokeDasharray="4 4" />;
}

/** The kite under (or within 40 px of the centre of) a point in sky px. */
function kiteAt(p: KitePuzzle, width: number, pt: Pt, skip: number): number | null {
  let best: number | null = null;
  let bestD = 44;
  p.kites.forEach((k, i) => {
    const d = Math.hypot((k.x / 100) * width - pt.x, k.y - pt.y);
    if (i !== skip && d <= bestD) {
      best = i;
      bestD = d;
    }
  });
  return best;
}

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  /** Pair numbers in the order they were tied. */
  const [tied, setTied] = useState<number[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [drag, setDrag] = useState<{ from: number; at: Pt } | null>(null);
  const [retract, setRetract] = useState<{ id: number; from: Pt; to: Pt } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const sky = useRef<HTMLDivElement>(null);
  const press = useRef<{ from: number; start: Pt; moved: boolean; id: number } | null>(null);
  const dragEndedAt = useRef(0);
  const retractId = useRef(0);
  const solved = isSolved(p, tied);

  const width = () => sky.current?.getBoundingClientRect().width ?? 300;
  const local = (e: React.PointerEvent): Pt => {
    const r = sky.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const centre = (i: number): Pt => ({ x: (p.kites[i]!.x / 100) * width(), y: p.kites[i]!.y });
  const isTied = (i: number) => p.kites[i]!.pair !== null && tied.includes(p.kites[i]!.pair!);

  const attempt = (a: number, b: number, end?: Pt) => {
    if (solved || isTied(a) || isTied(b)) return;
    if (canTie(p, a, b)) {
      playSound('tap');
      const next = [...tied, p.kites[a]!.pair!];
      setTied(next);
      setNote(t.rhyme(p.kites[a]!.word, p.kites[b]!.word));
      if (isSolved(p, next)) onSolved();
    } else {
      setRetract({ id: ++retractId.current, from: centre(a), to: end ?? centre(b) });
      setNote(t.noRhyme);
    }
  };

  const tap = (i: number) => {
    if (solved || isTied(i)) return;
    if (selected === null || selected === i) {
      setSelected(selected === i ? null : i);
      return;
    }
    setSelected(null);
    attempt(selected, i);
  };

  const strings = p.kites.flatMap((k, i) =>
    k.pair !== null && tied.includes(k.pair) && p.kites.findIndex((o) => o.pair === k.pair) === i
      ? [{ a: i, b: p.kites.findIndex((o, j) => j !== i && o.pair === k.pair), colour: STRING_COLOURS[tied.indexOf(k.pair) % STRING_COLOURS.length]! }]
      : [],
  );

  return (
    <div className="flex flex-1 flex-col items-center gap-2">
      <Prompt icon={<Icon name="drag" />}>{t.prompt}</Prompt>
      {p.kites.some((k) => k.pair === null) && <p className="text-center text-[15px] text-[var(--ink-soft)]">{t.spare}</p>}

      <div ref={sky} className="relative w-full max-w-[340px] touch-none select-none" style={{ height: p.height }} role="group" aria-label={t.sky}>
        <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
          {strings.map((s) => (
            <line key={s.a} x1={`${p.kites[s.a]!.x}%`} y1={p.kites[s.a]!.y} x2={`${p.kites[s.b]!.x}%`} y2={p.kites[s.b]!.y}
              stroke={s.colour} strokeWidth="3" strokeLinecap="round" className={cn(solved && 'qg-glow')} />
          ))}
          {drag && (
            <line x1={`${p.kites[drag.from]!.x}%`} y1={p.kites[drag.from]!.y} x2={drag.at.x} y2={drag.at.y}
              stroke="var(--ink-soft)" strokeWidth="2.5" strokeLinecap="round" />
          )}
          {retract && <Retract key={retract.id} from={retract.from} to={retract.to} onDone={() => setRetract((r) => (r?.id === retract.id ? null : r))} />}
        </svg>

        {p.kites.map((k, i) => {
          const done = isTied(i);
          const partner = done ? p.kites.find((o, j) => j !== i && o.pair === k.pair)!.word : null;
          return (
            <button key={i} type="button"
              aria-label={partner ? t.tied(k.word, partner) : t.kite(k.word)}
              aria-pressed={selected === i}
              aria-disabled={done || solved}
              style={{ left: `${k.x}%`, top: k.y - (p.pictures ? 39 : 28) }}
              className={cn('absolute flex -translate-x-1/2', p.pictures ? 'h-[104px] w-[84px]' : 'h-[84px] w-[80px]', ' flex-col items-center rounded-[var(--radius-md)] focus-visible:outline-3',
                selected === i && 'bg-[var(--surface)]/60 ring-4 ring-[var(--color-primary-300)]',
                done && solved && 'qg-glow')}
              onPointerDown={(e) => {
                if (done || solved) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                press.current = { from: i, start: local(e), moved: false, id: e.pointerId };
              }}
              onPointerMove={(e) => {
                const d = press.current;
                if (!d || d.id !== e.pointerId) return;
                const at = local(e);
                if (!d.moved && Math.hypot(at.x - d.start.x, at.y - d.start.y) > 6) {
                  d.moved = true;
                  setSelected(null);
                }
                if (d.moved) setDrag({ from: d.from, at });
              }}
              onPointerUp={(e) => {
                const d = press.current;
                press.current = null;
                if (!d || !d.moved) return;
                dragEndedAt.current = performance.now();
                setDrag(null);
                const at = local(e);
                const j = kiteAt(p, width(), at, d.from);
                if (j === null) setRetract({ id: ++retractId.current, from: centre(d.from), to: at });
                else attempt(d.from, j, at);
              }}
              onPointerCancel={() => {
                press.current = null;
                setDrag(null);
              }}
              onClick={(e) => {
                if (performance.now() - dragEndedAt.current < 400 || e.detail > 1) return;
                tap(i);
              }}>
              {p.pictures ? (
                <>
                  <KiteArt colour={k.colour} className="h-[84px] w-[78px]" />
                  <span className="absolute left-1/2 top-[19px] flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full bg-[#fbf8f2] shadow-[var(--shadow-sm)]">
                    <Picture id={k.word} className="h-9 w-9" />
                  </span>
                  <span aria-hidden="true" className={cn('-mt-1 rounded-full px-2 text-[13px] font-semibold leading-5 text-[var(--ink-soft)]', done && 'bg-[var(--color-success-100)]')}>
                    {k.word}
                  </span>
                </>
              ) : (
                <>
                  <KiteArt colour={k.colour} className={cn('h-14 w-[52px] transition-opacity duration-500', done && !solved && 'opacity-80')} />
                  <span className={cn('-mt-1 rounded-full px-2.5 font-display text-[19px] font-bold leading-7 text-[var(--ink)] shadow-[var(--shadow-sm)]',
                    done ? 'bg-[var(--color-success-100)]' : 'bg-[var(--surface)]')}>
                    {k.word}
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>

      <p className="min-h-6 text-center text-[15px] text-[var(--ink-soft)]" role="status">{solved ? t.done : note}</p>
    </div>
  );
}
