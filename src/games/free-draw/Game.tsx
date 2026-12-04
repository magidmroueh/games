import { useEffect, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { addPoint, addToGallery, COLOURS, H, W, WIDTHS, type DrawColour, type DrawStroke, type SavedDrawing } from './generator';
import { Strokes } from './art';
import { Icon } from '~/components/icons';
import { readJson, writeJson } from '~/lib/storage';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.draw;
const KEY = 'games-drawings-v1';
const PAPER = '#fbf7f2';

const iconBtn =
  'flex h-14 min-w-14 flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-soft)] shadow-[var(--shadow-sm)] disabled:opacity-40';

export function Game(_props: GameProps) {
  const [strokes, setStrokes] = useState<DrawStroke[]>([]);
  const [colour, setColour] = useState<DrawColour>(COLOURS[0]);
  const [width, setWidth] = useState<number>(WIDTHS[0]);
  const [gallery, setGallery] = useState<SavedDrawing[]>([]);
  const [justSaved, setJustSaved] = useState(false);
  const [paperH, setPaperH] = useState(H);
  const drawing = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    setGallery(readJson<SavedDrawing[]>(KEY, []));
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
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1500);
  };
  const thick = width === WIDTHS[1];

  return (
    <div className="flex flex-1 flex-col items-center gap-2">
      <h2 className="sr-only">{t.prompt}</h2>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${paperH}`}
        preserveAspectRatio="none"
        className="block h-[calc(100dvh-270px)] min-h-[320px] w-full touch-none select-none rounded-[var(--radius-md)] shadow-[var(--shadow-sm)]"
        role="img"
        aria-label={t.paper}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drawing.current = true;
          const [x, y] = pos(e);
          setStrokes((s) => [...s, addPoint({ colour, width, pts: [] }, x, y, paperH)]);
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const [x, y] = pos(e);
          setStrokes((s) => [...s.slice(0, -1), addPoint(s[s.length - 1]!, x, y, paperH)]);
        }}
        onPointerUp={() => (drawing.current = false)}
        onPointerCancel={() => (drawing.current = false)}
      >
        <rect width={W} height={paperH} fill={PAPER} />
        <Strokes strokes={strokes} />
      </svg>

      <div className="flex w-full items-center justify-between gap-1" role="radiogroup" aria-label={t.colours}>
        {COLOURS.map((c, i) => (
          <button key={c} type="button" role="radio" aria-checked={colour === c} aria-label={t.colour(i + 1)} onClick={() => setColour(c)}
            className={cn('flex h-14 min-w-0 flex-1 items-center justify-center rounded-full border-2 transition-transform',
              colour === c ? 'border-[var(--ink-soft)]' : 'border-transparent')}>
            <span className="h-9 w-9 rounded-full" style={{ background: c }} />
          </button>
        ))}
      </div>

      <div className="flex w-full items-center gap-2">
        <button type="button" aria-label={thick ? t.thin : t.thick} onClick={() => setWidth(thick ? WIDTHS[0] : WIDTHS[1])} className={iconBtn}>
          <span className="rounded-full" style={{ width: width + 4, height: width + 4, background: colour }} />
        </button>
        <button type="button" aria-label={t.undo} onClick={() => setStrokes((s) => s.slice(0, -1))} disabled={!hasDrawing} className={iconBtn}>
          <Icon name="undo" />
        </button>
        <button type="button" aria-label={t.clear} onClick={() => setStrokes([])} disabled={!hasDrawing} className={iconBtn}>
          <Icon name="trash" />
        </button>
        <button type="button" aria-label={justSaved ? t.saved : t.save} onClick={save} disabled={!hasDrawing}
          className={cn(iconBtn, 'border-transparent bg-[var(--color-primary-500)] text-[var(--ink-on-primary)]')}>
          <Icon name={justSaved ? 'check' : 'save'} />
        </button>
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
