import { useEffect, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { addDesign, cleanDesigns, emptyTile, isBlank, MODES, N, paint, SHAPES, TILES, type Cell, type Design, type Mode, type Tile } from './generator';
import { ShapeMark, Wallpaper } from './art';
import { colourOf, PALETTE, PAPER, PAPER_LINE } from '../pixel-quilt/palette';
import { fromKeyboard, usePaintDrag } from '../pixel-quilt/paint';
import { Prompt } from '~/components/ui';
import { Icon, type IconName } from '~/components/icons';
import { readJson, writeJson } from '~/lib/storage';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.patternTiles;
const KEY = 'games-pattern-tiles-v1';
const ERASER = -1;
const MODE_ICON: Record<Mode, IconName> = { plain: 'tiles', mirror: 'mirror', turn: 'pinwheel' };

const toolBtn =
  'flex h-14 min-w-0 flex-1 items-center justify-center rounded-full border-2 bg-[var(--surface)] text-[var(--ink-soft)] shadow-[var(--shadow-sm)] disabled:opacity-40';
const on = 'border-[var(--ink-soft)] text-[var(--ink)]';
const off = 'border-transparent';

function ShapeIcon({ shape, colour, turn }: { shape: number; colour: string; turn: number }) {
  return (
    <svg viewBox="-0.15 -0.15 1.3 1.3" className="h-8 w-8" aria-hidden="true">
      <rect x="-0.15" y="-0.15" width="1.3" height="1.3" rx="0.2" fill={PAPER} />
      <ShapeMark shape={shape} colour={colour} turn={turn} />
    </svg>
  );
}

export function Game(_props: GameProps) {
  const [tile, setTile] = useState<Tile>(emptyTile);
  const [shape, setShape] = useState(0);
  const [colour, setColour] = useState(1);
  const [turn, setTurn] = useState(0);
  const [mode, setMode] = useState<Mode>('mirror');
  const [designs, setDesigns] = useState<Design[]>([]);
  const [justSaved, setJustSaved] = useState(false);
  const savedTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(savedTimer.current), []);
  useEffect(() => setDesigns(cleanDesigns(readJson<unknown>(KEY, []))), []);

  const brush = (): Cell | null => (shape === ERASER ? null : [shape, colour, turn]);
  const put = (i: number) => setTile((tl) => paint(tl, i, brush()));
  const drag = usePaintDrag((i) => put(i));

  const save = () => {
    const next = addDesign(designs, tile, mode, Date.now());
    if (next === designs) return;
    setDesigns(next);
    writeJson(KEY, next);
    playSound('correct');
    setJustSaved(true);
    window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setJustSaved(false), 1500);
  };

  const blank = isBlank(tile);
  const describe = (cell: Cell | null) => (cell ? t.cellShape(t.shapes[cell[0]]!, t.colourNames[cell[1] - 1]!) : t.empty);

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name="pattern" />}>{t.prompt}</Prompt>

      <div className="flex w-full items-center gap-1" role="radiogroup" aria-label={t.colours}>
        {PALETTE.map((hex, k) => (
          <button key={hex} type="button" role="radio" aria-checked={colour === k + 1} aria-label={t.colour(t.colourNames[k]!)} data-colour={k + 1}
            onClick={() => {
              setColour(k + 1);
              if (shape === ERASER) setShape(0);
            }}
            className={cn('flex h-14 min-w-0 flex-1 items-center justify-center rounded-full border-2', colour === k + 1 && shape !== ERASER ? 'border-[var(--ink-soft)]' : 'border-transparent')}>
            <span className="h-9 w-9 rounded-full" style={{ background: hex }} />
          </button>
        ))}
      </div>

      <div className="flex w-full items-center gap-1" role="radiogroup" aria-label={t.brushes}>
        {SHAPES.map((name, k) => (
          <button key={name} type="button" role="radio" aria-checked={shape === k} aria-label={t.shapes[k]} data-shape={k}
            onClick={() => setShape(k)} className={cn(toolBtn, shape === k ? on : off)}>
            <ShapeIcon shape={k} colour={colourOf(colour)} turn={turn} />
          </button>
        ))}
        <button type="button" role="radio" aria-checked={shape === ERASER} aria-label={t.eraser} onClick={() => setShape(ERASER)}
          className={cn(toolBtn, shape === ERASER ? on : off)}>
          <Icon name="eraser" className="h-6 w-6" />
        </button>
        <button type="button" aria-label={t.turn} onClick={() => setTurn((x) => (x + 1) % 4)} className={cn(toolBtn, off)}>
          <Icon name="turn" className="h-6 w-6" />
        </button>
      </div>

      <div
        role="grid"
        aria-label={t.tile}
        {...drag}
        className="grid w-full max-w-[240px] touch-none select-none overflow-hidden rounded-[var(--radius-sm)] shadow-[var(--shadow-sm)]"
        style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))`, gap: 1, padding: 1, background: PAPER_LINE }}
      >
        {Array.from({ length: N }, (_, r) => (
          <div role="row" key={r} className="contents">
            {Array.from({ length: N }, (_, c) => {
              const i = r * N + c;
              const cell = tile[i]!;
              return (
                <button key={i} type="button" role="gridcell" data-cell={i} aria-label={t.cell(r + 1, c + 1, describe(cell))}
                  onClick={(e) => fromKeyboard(e) && put(i)} className="aspect-square min-w-0" style={{ background: PAPER }}>
                  {cell && (
                    <svg viewBox="0 0 1 1" className="block h-full w-full" aria-hidden="true">
                      <ShapeMark shape={cell[0]} colour={colourOf(cell[1])} turn={cell[2]} />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="flex w-full max-w-[320px] items-center gap-2" role="radiogroup" aria-label={t.repeats}>
        {MODES.map((md) => (
          <button key={md} type="button" role="radio" aria-checked={mode === md} aria-label={t.modes[md]} onClick={() => setMode(md)}
            className={cn(toolBtn, mode === md ? on : off)}>
            <Icon name={MODE_ICON[md]} className="h-6 w-6" />
          </button>
        ))}
      </div>

      <Wallpaper tile={tile} mode={mode} tiles={TILES} label={t.wallpaper(t.modes[mode]!)}
        className="w-full max-w-[360px] rounded-[var(--radius-sm)] shadow-[var(--shadow-sm)]" />

      <div className="flex w-full max-w-[320px] items-center gap-2">
        <button type="button" aria-label={t.clear} disabled={blank} onClick={() => setTile(emptyTile())} className={cn(toolBtn, 'border-[var(--hairline)]')}>
          <Icon name="trash" />
        </button>
        <button type="button" aria-label={justSaved ? t.saved : t.save} disabled={blank} onClick={save}
          className={cn(toolBtn, 'border-transparent bg-[var(--action)] text-[var(--ink-on-primary)]')}>
          <Icon name={justSaved ? 'check' : 'save'} />
        </button>
      </div>

      <section className="mt-1 w-full" aria-label={t.gallery}>
        <p className="mb-2 px-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink-mute)]">{t.gallery}</p>
        {designs.length === 0 ? (
          <p className="px-1 text-[14px] text-[var(--ink-mute)]">{t.galleryEmpty}</p>
        ) : (
          <ul className="grid grid-cols-4 gap-2">
            {designs.map((d, i) => (
              <li key={d.id} className={i === 0 && justSaved ? 'qg-glow' : undefined}>
                <button type="button" aria-label={t.load(designs.length - i)} onClick={() => {
                  setTile(d.tile.map((c) => (c ? ([...c] as Cell) : null)));
                  setMode(d.mode);
                }} className="block w-full overflow-hidden rounded-[var(--radius-sm)] shadow-[var(--shadow-sm)]">
                  <Wallpaper tile={d.tile} mode={d.mode} tiles={2} className="block w-full" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
