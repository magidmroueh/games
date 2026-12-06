import { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from '../types';
import {
  addPicture, cellName, cleanPictures, emptyCells, generate, isSolved, paintCell, runsOf, type Cells, type SavedPicture,
} from './generator';
import { colourOf, PALETTE, PAPER_LINE } from './palette';
import { fromKeyboard, usePaintDrag } from './paint';
import { PixelPreview } from './art';
import { Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { readJson, writeJson } from '~/lib/storage';
import { playSound } from '~/lib/sound';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.pixelQuilt;
const KEY = 'games-pixel-quilt-v1';
const ERASE = 0;
const LETTERS = 'ABCDEFGHIJ';

const roundBtn =
  'flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-2 bg-[var(--surface)] text-[var(--ink-soft)] shadow-[var(--shadow-sm)] disabled:opacity-40';

export function Game({ level, seed, onSolved }: GameProps) {
  const p = useMemo(() => generate(level, seed), [level, seed]);
  const [free, setFree] = useState(false);
  const [cells, setCells] = useState<Cells>(() => emptyCells(p.n));
  const [freeCells, setFreeCells] = useState<Cells>(() => emptyCells(p.n));
  const [colour, setColour] = useState<number>(p.colours[0]!);
  const [freeColour, setFreeColour] = useState<number>(1);
  const [solved, setSolved] = useState(false);
  const [saved, setSaved] = useState<SavedPicture[]>([]);
  const [justSaved, setJustSaved] = useState(false);
  const savedTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(savedTimer.current), []);
  useEffect(() => setSaved(cleanPictures(readJson<unknown>(KEY, []))), []);

  const n = free ? Math.sqrt(freeCells.length) : p.n;
  const grid = free ? freeCells : cells;
  const brush = free ? freeColour : colour;
  const choices = free ? PALETTE.map((_, i) => i + 1) : p.colours;
  const coords = level === 3 && !free;

  const paint = (i: number) => {
    if (free) {
      setFreeCells((c) => paintCell(c, i, brush));
      return;
    }
    if (solved) return;
    const next = paintCell(cells, i, brush);
    if (next === cells) return;
    setCells(next);
    if (isSolved(p, next)) {
      setSolved(true);
      onSolved();
    }
  };
  const drag = usePaintDrag((i) => paint(i));

  const save = () => {
    const next = addPicture(saved, n, freeCells, Date.now());
    if (next === saved) return;
    setSaved(next);
    writeJson(KEY, next);
    playSound('correct');
    setJustSaved(true);
    window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setJustSaved(false), 1500);
  };

  const colourName = (v: number) => (v === ERASE ? t.empty : t.colourNames[v - 1] ?? '');
  const blank = freeCells.every((v) => v === 0);

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <Prompt icon={<Icon name={free ? 'pencil' : 'palette'} />}>{free ? t.free : coords ? t.coords : t.copy}</Prompt>

      <div className="flex w-full items-center justify-center gap-3">
        {!free && !coords && (
          <PixelPreview n={p.n} cells={p.target} label={t.target}
            className={cn('h-24 w-24 rounded-[var(--radius-sm)] shadow-[var(--shadow-sm)]', solved && 'qg-glow')} />
        )}
        <div className="flex gap-2" role="radiogroup" aria-label={t.mode}>
          {([false, true] as const).map((f) => (
            <button key={String(f)} type="button" role="radio" aria-checked={free === f} aria-label={f ? t.freeMode : t.puzzleMode}
              onClick={() => setFree(f)}
              className={cn(roundBtn, free === f ? 'border-[var(--ink-soft)] text-[var(--ink)]' : 'border-transparent')}>
              <Icon name={f ? 'pencil' : 'eye'} className="h-6 w-6" />
            </button>
          ))}
        </div>
      </div>

      {coords && (
        <ul className="flex w-full flex-col gap-1.5 rounded-[var(--radius-md)] bg-[var(--surface)]/80 p-2.5 shadow-[var(--shadow-sm)]" aria-label={t.list}>
          {p.colours.map((v) => (
            <li key={v} className="flex items-start gap-2">
              <span className="mt-0.5 h-5 w-5 shrink-0 rounded-full" style={{ background: colourOf(v) }} aria-hidden="true" />
              <span className="sr-only">{colourName(v)}:</span>
              <span className="flex flex-wrap gap-x-2 gap-y-0.5 font-mono text-[14px] leading-6 text-[var(--ink)]">
                {runsOf(p.target, p.n, v).map((run) => {
                  const done = Array.from({ length: run.c1 - run.c0 + 1 }, (_, k) => cells[run.r * p.n + run.c0 + k] === v).every(Boolean);
                  const a = cellName(run.r, run.c0), b = cellName(run.r, run.c1);
                  return (
                    <span key={`${run.r}-${run.c0}`} data-run={`${v}:${run.r}:${run.c0}:${run.c1}`} className={cn('transition-opacity duration-500', done && 'opacity-35')}>
                      {run.c0 === run.c1 ? a : `${a}–${b}`}
                    </span>
                  );
                })}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="w-full" style={{ maxWidth: n * 56 + (coords ? 18 : 0) }}>
        {coords && (
          <div className="grid pl-[18px] text-center text-[11px] font-semibold text-[var(--ink-soft)]" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }} aria-hidden="true">
            {Array.from({ length: n }, (_, c) => <span key={c}>{LETTERS[c]}</span>)}
          </div>
        )}
        <div className="flex">
          {coords && (
            <div className="grid w-[18px] shrink-0 pr-0.5 text-right text-[11px] font-semibold text-[var(--ink-soft)]" style={{ gridTemplateRows: `repeat(${n}, minmax(0, 1fr))` }} aria-hidden="true">
              {Array.from({ length: n }, (_, r) => <span key={r} className="flex items-center justify-end">{r + 1}</span>)}
            </div>
          )}
          <div
            role="grid"
            aria-label={t.grid(n)}
            {...drag}
            className={cn('grid min-w-0 flex-1 touch-none select-none overflow-hidden rounded-[var(--radius-sm)] shadow-[var(--shadow-sm)]', solved && !free && 'qg-glow')}
            style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap: 1, background: PAPER_LINE, padding: 1 }}
          >
            {Array.from({ length: n }, (_, r) => (
              <div role="row" key={r} className="contents">
                {Array.from({ length: n }, (_, c) => {
                  const i = r * n + c;
                  return (
                    <button
                      key={i}
                      type="button"
                      role="gridcell"
                      data-cell={i}
                      aria-label={t.cell(cellName(r, c), colourName(grid[i]!))}
                      onClick={(e) => fromKeyboard(e) && paint(i)}
                      className="aspect-square min-w-0 transition-colors duration-150"
                      style={{ background: colourOf(grid[i]!) }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex w-full flex-wrap items-center justify-center gap-2" role="radiogroup" aria-label={t.colours}>
        {[...choices, ERASE].map((v) => (
          <button key={v} type="button" role="radio" data-v={v} aria-checked={brush === v} aria-label={v === ERASE ? t.eraser : t.colour(colourName(v))}
            onClick={() => (free ? setFreeColour(v) : setColour(v))}
            className={cn(roundBtn, brush === v ? 'border-[var(--ink-soft)]' : 'border-transparent')}>
            {v === ERASE ? <Icon name="eraser" className="h-6 w-6" /> : <span className="h-9 w-9 rounded-full" style={{ background: colourOf(v) }} />}
          </button>
        ))}
      </div>

      {free && (
        <>
          <div className="flex w-full max-w-[320px] items-center gap-2">
            <button type="button" aria-label={t.clear} disabled={blank} onClick={() => setFreeCells(emptyCells(n))} className={cn(roundBtn, 'flex-1 border-[var(--hairline)]')}>
              <Icon name="trash" />
            </button>
            <button type="button" aria-label={justSaved ? t.saved : t.save} disabled={blank} onClick={save}
              className={cn(roundBtn, 'flex-1 border-transparent bg-[var(--action)] text-[var(--ink-on-primary)]')}>
              <Icon name={justSaved ? 'check' : 'save'} />
            </button>
          </div>
          <section className="mt-1 w-full" aria-label={t.gallery}>
            <p className="mb-2 px-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--ink-mute)]">{t.gallery}</p>
            {saved.length === 0 ? (
              <p className="px-1 text-[14px] text-[var(--ink-mute)]">{t.galleryEmpty}</p>
            ) : (
              <ul className="grid grid-cols-4 gap-2">
                {saved.map((s, i) => (
                  <li key={s.id} className={i === 0 && justSaved ? 'qg-glow' : undefined}>
                    <button type="button" aria-label={t.load(saved.length - i)} onClick={() => setFreeCells(s.cells.slice())}
                      className="block w-full overflow-hidden rounded-[var(--radius-sm)] shadow-[var(--shadow-sm)]">
                      <PixelPreview n={s.n} cells={s.cells} className="block w-full" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
