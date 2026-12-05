import { useEffect, useRef, useState } from 'react';
import type { GameProps } from '../types';
import {
  addPoint, addToGallery, cleanGallery, COLOURS, ERASER, eraserWidth, H, makeStamp, STAMPS, W, WIDTHS,
  type DrawColour, type DrawStroke, type SavedDrawing, type StampKind,
} from './generator';
import { StampShape, Strokes } from './art';
import { Icon } from '~/components/icons';
import { readJson, writeJson } from '~/lib/storage';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.draw;
const KEY = 'games-drawings-v1';
const PAPER = '#fbf7f2';

const iconBtn =
  'flex h-14 min-w-14 flex-1 items-center justify-center gap-1.5 rounded-full border-2 border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-soft)] shadow-[var(--shadow-sm)] disabled:opacity-40';
const activeBtn = 'border-[var(--ink-soft)]';

type Tool = 'brush' | 'eraser' | 'stamp';

function StampIcon({ kind, colour, size = 30 }: { kind: StampKind; colour: string; size?: number }) {
  return (
    <svg viewBox="-21 -21 42 42" width={size} height={size} aria-hidden="true">
      <StampShape kind={kind} colour={colour} />
    </svg>
  );
}

export function Game(_props: GameProps) {
  const [strokes, setStrokes] = useState<DrawStroke[]>([]);
  const [colour, setColour] = useState<DrawColour>(COLOURS[0]);
  const [width, setWidth] = useState<number>(WIDTHS[0]);
  const [tool, setTool] = useState<Tool>('brush');
  const [stamp, setStamp] = useState<StampKind>('star');
  const [full, setFull] = useState(false);
  /** The page as it was before Clear, so Undo can bring it back. */
  const [cleared, setCleared] = useState<DrawStroke[] | null>(null);
  const [gallery, setGallery] = useState<SavedDrawing[]>([]);
  const [justSaved, setJustSaved] = useState(false);
  const [paperH, setPaperH] = useState(H);
  /** The one pointer drawing right now; a second finger or a palm must not join the line. */
  const drawing = useRef<number | null>(null);
  const savedTimer = useRef(0);
  const svgRef = useRef<SVGSVGElement>(null);
  useEffect(() => () => window.clearTimeout(savedTimer.current), []);

  useEffect(() => {
    setGallery(cleanGallery(readJson<unknown>(KEY, [])));
  }, []);

  // The paper fills the space it is given; its drawing height follows its shape.
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const r = entry!.contentRect;
      if (r.width > 0) setPaperH(Math.round((W * r.height) / r.width));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Full page: cover the screen, stop the page behind from scrolling, Escape to leave.
  useEffect(() => {
    if (!full) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFull(false);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [full]);

  const pos = (e: React.PointerEvent) => {
    const r = svgRef.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * paperH] as const;
  };

  const hasDrawing = strokes.length > 0;
  const save = () => {
    const next = addToGallery(gallery, strokes, Date.now(), paperH);
    if (next === gallery) return;
    setGallery(next);
    writeJson(KEY, next);
    playSound('correct');
    setStrokes([]);
    setCleared(null);
    setJustSaved(true);
    window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setJustSaved(false), 1500);
  };
  const thick = width === WIDTHS[1];
  const clear = () => {
    setCleared(strokes);
    setStrokes([]);
  };
  const undo = () => {
    if (strokes.length === 0 && cleared) {
      setStrokes(cleared);
      setCleared(null);
    } else setStrokes((s) => s.slice(0, -1));
  };
  /** Tapping the active tool toggles thin/thick; tapping another tool selects it. */
  const pickTool = (next: Tool) => (tool === next ? setWidth(thick ? WIDTHS[0] : WIDTHS[1]) : setTool(next));

  return (
    <div className="flex flex-1 flex-col items-center gap-2">
      <h2 className="sr-only">{t.prompt}</h2>
      <div
        className={cn(
          'flex w-full flex-col gap-2',
          full
            ? 'fixed inset-0 z-50 bg-[var(--bg)] px-2 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))]'
            : 'h-[calc(100dvh-140px)] min-h-[480px]',
        )}
      >
        <div className="relative min-h-0 w-full flex-1">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${paperH}`}
            preserveAspectRatio="none"
            className="block h-full w-full touch-none select-none rounded-[var(--radius-md)] shadow-[var(--shadow-sm)]"
            role="img"
            aria-label={t.paper}
            onPointerDown={(e) => {
              if (drawing.current !== null) return;
              const [x, y] = pos(e);
              if (tool === 'stamp') {
                setStrokes((s) => [...s, makeStamp(stamp, colour, width, x, y, paperH)]);
                return;
              }
              e.currentTarget.setPointerCapture(e.pointerId);
              drawing.current = e.pointerId;
              const mark = tool === 'eraser' ? { colour: ERASER, width: eraserWidth(width), pts: [] } : { colour, width, pts: [] };
              setStrokes((s) => [...s, addPoint(mark, x, y, paperH)]);
            }}
            onPointerMove={(e) => {
              if (drawing.current !== e.pointerId) return;
              const [x, y] = pos(e);
              setStrokes((s) => [...s.slice(0, -1), addPoint(s[s.length - 1]!, x, y, paperH)]);
            }}
            onPointerUp={(e) => e.pointerId === drawing.current && (drawing.current = null)}
            onPointerCancel={(e) => e.pointerId === drawing.current && (drawing.current = null)}
          >
            <rect width={W} height={paperH} fill={PAPER} />
            <Strokes strokes={strokes} />
          </svg>
          <button
            type="button"
            aria-label={t.clear}
            onClick={clear}
            disabled={!hasDrawing}
            className="absolute top-1 left-1 flex h-14 w-14 items-center justify-center rounded-full text-[var(--ink-mute)] disabled:opacity-0"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface)]/90 shadow-[var(--shadow-sm)]">
              <Icon name="trash" />
            </span>
          </button>
          <button
            type="button"
            aria-label={full ? t.smallPage : t.fullPage}
            aria-pressed={full}
            onClick={() => setFull((f) => !f)}
            className="absolute top-1 right-1 flex h-14 w-14 items-center justify-center rounded-full text-[var(--ink-mute)]"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface)]/90 shadow-[var(--shadow-sm)]">
              <Icon name={full ? 'shrink' : 'expand'} />
            </span>
          </button>
        </div>

        <div className="flex w-full items-center justify-between gap-1" role="radiogroup" aria-label={t.colours}>
          {COLOURS.map((c, i) => (
            <button key={c} type="button" role="radio" aria-checked={colour === c} aria-label={t.colour(i + 1)} onClick={() => setColour(c)}
              className={cn('flex h-14 min-w-0 flex-1 items-center justify-center rounded-full border-2 transition-transform',
                colour === c ? 'border-[var(--ink-soft)]' : 'border-transparent')}>
              <span className="h-9 w-9 rounded-full" style={{ background: c }} />
            </button>
          ))}
        </div>

        {tool === 'stamp' && (
          <div className="flex w-full items-center justify-between gap-1" role="radiogroup" aria-label={t.stamps}>
            {STAMPS.map((k) => (
              <button key={k} type="button" role="radio" aria-checked={stamp === k} aria-label={t.stamp[k]} onClick={() => setStamp(k)}
                className={cn('flex h-14 min-w-0 flex-1 items-center justify-center rounded-full border-2',
                  stamp === k ? 'border-[var(--ink-soft)] bg-[var(--surface)]' : 'border-transparent')}>
                <StampIcon kind={k} colour={colour} />
              </button>
            ))}
          </div>
        )}

        <div className="flex w-full items-center gap-1.5">
          <button type="button" aria-label={tool === 'brush' ? (thick ? t.thin : t.thick) : t.brush} aria-pressed={tool === 'brush'}
            onClick={() => pickTool('brush')} className={cn(iconBtn, tool === 'brush' && activeBtn)}>
            <span className="rounded-full" style={{ width: width + 4, height: width + 4, background: colour }} />
          </button>
          <button type="button" aria-label={t.eraser} aria-pressed={tool === 'eraser'} onClick={() => pickTool('eraser')}
            className={cn(iconBtn, tool === 'eraser' && activeBtn)}>
            <Icon name="eraser" className={thick ? 'h-7 w-7' : 'h-5 w-5'} />
          </button>
          <button type="button" aria-label={t.stamps} aria-pressed={tool === 'stamp'} onClick={() => pickTool('stamp')}
            className={cn(iconBtn, tool === 'stamp' && activeBtn)}>
            <StampIcon kind={stamp} colour={colour} size={thick ? 30 : 22} />
          </button>
          <button type="button" aria-label={t.undo} onClick={undo} disabled={!hasDrawing && !cleared} className={iconBtn}>
            <Icon name="undo" />
          </button>
          <button type="button" aria-label={justSaved ? t.saved : t.save} onClick={save} disabled={!hasDrawing}
            className={cn(iconBtn, 'border-transparent bg-[var(--action)] text-[var(--ink-on-primary)]')}>
            <Icon name={justSaved ? 'check' : 'save'} />
          </button>
        </div>
      </div>

      <section className="mt-3 w-full" aria-label={t.gallery}>
        <p className="mb-2 px-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink-mute)]">{t.gallery}</p>
        {gallery.length === 0 ? (
          <p className="px-1 text-[14px] text-[var(--ink-mute)]">{t.empty}</p>
        ) : (
          <ul className="grid grid-cols-3 gap-2">
            {gallery.map((d, i) => (
              <li key={d.id} className={i === 0 && justSaved ? 'qg-glow' : undefined}>
                <svg viewBox={`0 0 ${W} ${d.h ?? H}`} className="w-full rounded-[var(--radius-sm)] shadow-[var(--shadow-sm)]" role="img" aria-label={t.drawing(gallery.length - i)}>
                  <rect width={W} height={d.h ?? H} fill={PAPER} />
                  <Strokes strokes={d.strokes} />
                </svg>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
