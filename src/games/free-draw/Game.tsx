import { useEffect, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { addPoint, addToGallery, COLOURS, H, W, WIDTHS, type DrawColour, type DrawStroke, type SavedDrawing } from './generator';
import { Strokes } from './art';
import { PillButton, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { readJson, writeJson } from '~/lib/storage';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.draw;
const KEY = 'games-drawings-v1';
const PAPER = '#fbf7f2';

export function Game(_props: GameProps) {
  const [strokes, setStrokes] = useState<DrawStroke[]>([]);
  const [colour, setColour] = useState<DrawColour>(COLOURS[0]);
  const [width, setWidth] = useState<number>(WIDTHS[0]);
  const [gallery, setGallery] = useState<SavedDrawing[]>([]);
  const [justSaved, setJustSaved] = useState(false);
  const drawing = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    setGallery(readJson<SavedDrawing[]>(KEY, []));
  }, []);

  const pos = (e: React.PointerEvent) => {
    const r = svgRef.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H] as const;
  };

  const hasDrawing = strokes.length > 0;
  const save = () => {
    const next = addToGallery(gallery, strokes, Date.now());
    if (next === gallery) return;
    setGallery(next);
    writeJson(KEY, next);
    playSound('correct');
    setStrokes([]);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1500);
  };

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="pencil" />}>{t.prompt}</Prompt>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full touch-none select-none rounded-[var(--radius-md)] shadow-[var(--shadow-sm)]"
        role="img"
        aria-label={t.paper}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drawing.current = true;
          const [x, y] = pos(e);
          setStrokes((s) => [...s, addPoint({ colour, width, pts: [] }, x, y)]);
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const [x, y] = pos(e);
          setStrokes((s) => [...s.slice(0, -1), addPoint(s[s.length - 1]!, x, y)]);
        }}
        onPointerUp={() => (drawing.current = false)}
        onPointerCancel={() => (drawing.current = false)}
      >
        <rect width={W} height={H} fill={PAPER} />
        <Strokes strokes={strokes} />
      </svg>

      <div className="flex w-full flex-wrap items-center justify-center gap-2" role="radiogroup" aria-label={t.colours}>
        {COLOURS.map((c, i) => (
          <button key={c} type="button" role="radio" aria-checked={colour === c} aria-label={t.colour(i + 1)} onClick={() => setColour(c)}
            className={cn('flex h-14 w-14 items-center justify-center rounded-full border-2 transition-transform',
              colour === c ? 'scale-105 border-[var(--ink-soft)]' : 'border-transparent')}>
            <span className="h-10 w-10 rounded-full" style={{ background: c }} />
          </button>
        ))}
      </div>

      <div className="flex w-full flex-wrap items-center justify-center gap-2">
        {WIDTHS.map((w, i) => (
          <button key={w} type="button" aria-pressed={width === w} aria-label={i === 0 ? t.thin : t.thick} onClick={() => setWidth(w)}
            className={cn('flex h-14 w-14 items-center justify-center rounded-full border bg-[var(--surface)] shadow-[var(--shadow-sm)]',
              width === w ? 'border-[var(--ink-soft)]' : 'border-[var(--hairline)]')}>
            <span className="rounded-full" style={{ width: w + 4, height: w + 4, background: colour }} />
          </button>
        ))}
        <button type="button" aria-label={t.undo} onClick={() => setStrokes((s) => s.slice(0, -1))} disabled={!hasDrawing}
          className="flex h-14 w-14 items-center justify-center rounded-full border border-[var(--hairline)] bg-[var(--surface)] text-[var(--ink-soft)] shadow-[var(--shadow-sm)] disabled:opacity-40">
          <Icon name="undo" />
        </button>
      </div>

      <div className="flex gap-3">
        <PillButton variant="soft" onClick={() => setStrokes([])} disabled={!hasDrawing}>
          <Icon name="trash" />
          {t.clear}
        </PillButton>
        <PillButton onClick={save} disabled={!hasDrawing}>
          <Icon name={justSaved ? 'check' : 'save'} />
          {justSaved ? t.saved : t.save}
        </PillButton>
      </div>

      <section className="mt-2 w-full" aria-label={t.gallery}>
        <p className="mb-2 px-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink-mute)]">{t.gallery}</p>
        {gallery.length === 0 ? (
          <p className="px-1 text-[14px] text-[var(--ink-mute)]">{t.empty}</p>
        ) : (
          <ul className="grid grid-cols-3 gap-2">
            {gallery.map((d, i) => (
              <li key={d.id} className={i === 0 && justSaved ? 'qg-glow' : undefined}>
                <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-[var(--radius-sm)] shadow-[var(--shadow-sm)]" role="img" aria-label={t.drawing(gallery.length - i)}>
                  <rect width={W} height={H} fill={PAPER} />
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
