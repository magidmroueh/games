import { useEffect, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { addPoint, addToGallery, cleanGallery, type SavedFlake, type Stroke } from './generator';
import { Flake } from './art';
import { PillButton, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { readJson, writeJson } from '~/lib/storage';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';

const t = m.play.snow;
const KEY = 'games-snowflakes-v1';

export function Game(_props: GameProps) {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [gallery, setGallery] = useState<SavedFlake[]>([]);
  const [justSaved, setJustSaved] = useState(false);
  /** The one pointer drawing right now; a second finger or a palm must not join the line. */
  const drawing = useRef<number | null>(null);
  const savedTimer = useRef(0);
  const svgRef = useRef<SVGSVGElement>(null);
  useEffect(() => () => window.clearTimeout(savedTimer.current), []);

  useEffect(() => {
    setGallery(cleanGallery(readJson<unknown>(KEY, [])));
  }, []);

  const point = (e: React.PointerEvent): [number, number] => {
    const r = svgRef.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 2.2 - 1.1, ((e.clientY - r.top) / r.height) * 2.2 - 1.1];
  };

  const save = () => {
    const next = addToGallery(gallery, strokes, Date.now());
    if (next === gallery) return;
    setGallery(next);
    writeJson(KEY, next);
    playSound('correct');
    setJustSaved(true);
    setStrokes([]);
    window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setJustSaved(false), 1500);
  };

  const hasDrawing = strokes.some((s) => s.length > 0);

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="snow" />}>{t.prompt}</Prompt>
      <svg
        ref={svgRef}
        viewBox="-1.1 -1.1 2.2 2.2"
        className="aspect-square w-full max-w-[360px] touch-none select-none rounded-full text-[var(--color-primary-500)]"
        role="img"
        aria-label={t.canvas}
        onPointerDown={(e) => {
          if (drawing.current !== null) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drawing.current = e.pointerId;
          setStrokes((s) => [...s, addPoint([], point(e))]);
        }}
        onPointerMove={(e) => {
          if (drawing.current !== e.pointerId) return;
          const p = point(e);
          setStrokes((s) => [...s.slice(0, -1), addPoint(s[s.length - 1] ?? [], p)]);
        }}
        onPointerUp={(e) => e.pointerId === drawing.current && (drawing.current = null)}
        onPointerCancel={(e) => e.pointerId === drawing.current && (drawing.current = null)}
      >
        <circle r="1.05" fill="#1e2447" />
        {Array.from({ length: 6 }, (_, k) => (
          <line key={k} x1="0" y1="0" x2={Math.cos((k * Math.PI) / 3) * 1.02} y2={Math.sin((k * Math.PI) / 3) * 1.02} stroke="#ffffff" strokeOpacity="0.08" strokeWidth="0.01" />
        ))}
        <path d="M0 0 L0 -1.02 A1.02 1.02 0 0 1 0.51 -0.883 Z" fill="#ffffff" fillOpacity="0.06" />
        <g className="text-[#e6f0ff]">
          <Flake strokes={strokes} />
        </g>
      </svg>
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
          <ul className="grid grid-cols-4 gap-2">
            {gallery.map((f, i) => (
              <li key={f.id} className={i === 0 && justSaved ? 'qg-glow' : undefined}>
                <svg viewBox="-1.1 -1.1 2.2 2.2" className="aspect-square w-full rounded-full text-[#e6f0ff]" role="img" aria-label={t.flake(gallery.length - i)}>
                  <circle r="1.05" fill="#1e2447" />
                  <Flake strokes={f.strokes} width={0.05} />
                </svg>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
