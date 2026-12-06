import { useRef } from 'react';
import type { Rng } from '~/lib/rng';
import { m } from '~/i18n/messages';
import { prefersReducedMotion } from '~/lib/motion';
import type { PlaceQuestion } from '../../content/trivia.types';
import { LAND_PATH, MAP } from '../../content/worldMap';
import { award, sides, TEAM_COLORS, undo, type NightState } from '../../core/state';
import { beginGame } from '../../core/flow';
import { fromMap, greatCircleKm, toMap } from '../../core/geo';
import { nightSound } from '../../core/sound';
import { GameFrame } from '../../ui/GameFrame';
import { NButton, teamName } from '../../ui/kit';
import { nextQuestion, pickTrivia, triviaAvailable, useGame } from '../common';
import type { NightGame } from '../types';
import { scorePins } from './logic';

const t = m.night;
const g$ = t.games['pin-it'];
const ZOOMS = [1, 2, 4, 8];
type Pt = { x: number; y: number };
const CENTER: Pt = toMap(20, 10);

interface Data {
  questions: PlaceQuestion[];
  phase: 'pin' | 'reveal';
  pins: (Pt | null)[];
  picking: number;
  cursor: Pt;
  zoom: number;
}

function start(s: NightState, rng: Rng): NightState {
  const { picked, state } = pickTrivia(s, 'place', s.setup.rounds, rng);
  const data: Data = { questions: picked, phase: 'pin', pins: [null, null, null, null], picking: 0, cursor: CENTER, zoom: 1 };
  return beginGame(state, 'pin-it', picked.length, data);
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** The visible part of the map: centred on the crosshair, kept inside the map. */
function viewBox(cursor: Pt, zoom: number) {
  const w = MAP.width / zoom;
  const h = MAP.height / zoom;
  const x = clamp(cursor.x - w / 2, 0, MAP.width - w);
  const y = clamp(cursor.y - h / 2, 0, MAP.height - h);
  return { x, y, w, h };
}

/** Fits the answer and every pin, with a margin, at the map's own shape. */
function fitBox(points: Pt[]) {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  let x0 = Math.min(...xs) - 120;
  let x1 = Math.max(...xs) + 120;
  let y0 = Math.min(...ys) - 120;
  let y1 = Math.max(...ys) + 120;
  const aspect = MAP.width / MAP.height;
  if ((x1 - x0) / (y1 - y0) < aspect) {
    const w = (y1 - y0) * aspect;
    const cx = (x0 + x1) / 2;
    x0 = cx - w / 2;
    x1 = cx + w / 2;
  } else {
    const h = (x1 - x0) / aspect;
    const cy = (y0 + y1) / 2;
    y0 = cy - h / 2;
    y1 = cy + h / 2;
  }
  return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
}

export function distanceKm(pin: Pt, q: PlaceQuestion) {
  const p = fromMap(pin.x, pin.y);
  return greatCircleKm(p.lat, p.lon, q.lat, q.lon);
}

function Screen() {
  const { s, set, g, d, setData } = useGame<Data>();
  const q = d.questions[g.index];
  const n = sides(s);
  const revealed = d.phase === 'reveal';
  const held = useRef(0);

  const nudge = (dx: number, dy: number, accel: number) =>
    setData((x) => {
      const step = (MAP.width / x.zoom / 70) * accel;
      return { ...x, cursor: { x: clamp(x.cursor.x + dx * step, 0, MAP.width), y: clamp(x.cursor.y + dy * step, 0, MAP.height) } };
    });
  const zoomBy = (dir: 1 | -1) =>
    setData((x) => {
      const i = clamp(ZOOMS.indexOf(x.zoom) + dir, 0, ZOOMS.length - 1);
      return { ...x, zoom: ZOOMS[i]! };
    });
  const drop = () =>
    set((x) => {
      const gd = x.game!.data as Data;
      const cq = gd.questions[x.game!.index];
      if (gd.phase !== 'pin' || !cq) return x;
      const pins = gd.pins.map((p, k) => (k === gd.picking ? gd.cursor : p));
      if (gd.picking + 1 < n) {
        return { ...x, game: { ...x.game!, data: { ...gd, pins, picking: gd.picking + 1, cursor: CENTER, zoom: 1 } } };
      }
      const dist = pins.slice(0, n).map((p) => (p ? distanceKm(p, cq) : null));
      nightSound(x.sound, 'reveal');
      return award(x, scorePins(dist), { ...gd, pins, phase: 'reveal' });
    });
  const next = () => set((x) => nextQuestion<Data>(x, { phase: 'pin', pins: [null, null, null, null], picking: 0, cursor: CENTER, zoom: 1 }, { rotate: false }));

  const answer = q ? toMap(q.lat, q.lon) : CENTER;
  const shownPins = d.pins.slice(0, n);
  const box = revealed ? fitBox([answer, ...shownPins.filter((p): p is Pt => !!p)]) : viewBox(d.cursor, d.zoom);
  const unit = box.w / 100; // marker sizes follow the zoom
  const dists = shownPins.map((p) => (p && q ? distanceKm(p, q) : null));
  const best = Math.min(...dists.filter((v): v is number => v !== null));

  return (
    <GameFrame
      focusKey={`${g.index}-${d.phase}-${d.picking}`}
      turn={!revealed && n > 1 ? d.picking : null}
      hint={revealed ? t.hints.next : t.hints.crosshair}
      controls={
        revealed ? (
          <>
            <NButton variant="primary" autoFocus onClick={next}>
              {t.next}
            </NButton>
            {g.undo && <NButton onClick={() => set(undo)}>{t.undo}</NButton>}
          </>
        ) : (
          <>
            <NButton variant="primary" onClick={drop}>
              {g$.drop}
            </NButton>
            <NButton onClick={() => zoomBy(1)} disabled={d.zoom === ZOOMS[ZOOMS.length - 1]}>
              {g$.zoomIn}
            </NButton>
            <NButton onClick={() => zoomBy(-1)} disabled={d.zoom === 1}>
              {g$.zoomOut}
            </NButton>
          </>
        )
      }
    >
      <div className="flex min-h-0 flex-1 flex-col gap-[2vh]">
        <p className="n-q text-center font-display font-semibold">
          {revealed ? (
            <span className="n-reveal">{q?.answer}</span>
          ) : (
            <>
              {n > 1 && s.teamsOn && (
                <span style={{ color: TEAM_COLORS[d.picking] }}>{teamName(s.teamNames[d.picking]!)} · </span>
              )}
              {q?.question}
            </>
          )}
        </p>
        <div
          data-nav=""
          data-autofocus={revealed ? undefined : ''}
          tabIndex={0}
          role="application"
          aria-label={`${g$.map}. ${t.hints.crosshair}`}
          onKeyDown={(e) => {
            if (revealed) return;
            if (e.key === 'Enter') {
              e.preventDefault();
              return drop();
            }
            const dirs: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
            const v = dirs[e.key];
            if (!v) return;
            // Push down past the bottom of the map to reach the buttons.
            if (e.key === 'ArrowDown' && d.cursor.y >= MAP.height - 1) return;
            e.preventDefault();
            held.current = e.repeat ? held.current + 1 : 0;
            nudge(v[0], v[1], Math.min(8, 1 + held.current * 0.35));
          }}
          onKeyUp={() => (held.current = 0)}
          onClick={(e) => {
            if (revealed) return;
            const r = (e.currentTarget.querySelector('svg') as SVGSVGElement).getBoundingClientRect();
            const scale = Math.min(r.width / box.w, r.height / box.h);
            const ox = r.left + (r.width - box.w * scale) / 2;
            const oy = r.top + (r.height - box.h * scale) / 2;
            setData((x) => ({ ...x, cursor: { x: clamp(box.x + (e.clientX - ox) / scale, 0, MAP.width), y: clamp(box.y + (e.clientY - oy) / scale, 0, MAP.height) } }));
          }}
          className="n-card relative min-h-0 flex-1 overflow-hidden bg-[#14263f] p-0"
        >
          <svg viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} className="h-full w-full" preserveAspectRatio="xMidYMid meet">
            <g style={{ transition: prefersReducedMotion() ? undefined : 'all 500ms' }}>
              <rect x={0} y={0} width={MAP.width} height={MAP.height} fill="#14263f" />
              <path d={LAND_PATH} fill="#3d4a5f" stroke="#55627a" strokeWidth={unit * 0.12} />
            </g>
            {revealed &&
              shownPins.map(
                (p, k) =>
                  p && (
                    <g key={k}>
                      <line x1={p.x} y1={p.y} x2={answer.x} y2={answer.y} stroke={TEAM_COLORS[k]} strokeWidth={unit * 0.35} strokeDasharray={`${unit} ${unit * 0.8}`} />
                      <circle cx={p.x} cy={p.y} r={unit * 1.1} fill={TEAM_COLORS[k]} stroke="#1b1c2a" strokeWidth={unit * 0.3} />
                    </g>
                  ),
              )}
            {revealed && (
              <g className="n-reveal">
                <circle cx={answer.x} cy={answer.y} r={unit * 1.6} fill="#f2f2f7" stroke="#1b1c2a" strokeWidth={unit * 0.35} />
                <circle cx={answer.x} cy={answer.y} r={unit * 0.6} fill="#1b1c2a" />
              </g>
            )}
            {!revealed && (
              <g stroke={n > 1 ? TEAM_COLORS[d.picking] : '#e2a848'} strokeWidth={unit * 0.4} strokeLinecap="round">
                <line x1={d.cursor.x - unit * 3} y1={d.cursor.y} x2={d.cursor.x - unit} y2={d.cursor.y} />
                <line x1={d.cursor.x + unit} y1={d.cursor.y} x2={d.cursor.x + unit * 3} y2={d.cursor.y} />
                <line x1={d.cursor.x} y1={d.cursor.y - unit * 3} x2={d.cursor.x} y2={d.cursor.y - unit} />
                <line x1={d.cursor.x} y1={d.cursor.y + unit} x2={d.cursor.x} y2={d.cursor.y + unit * 3} />
                <circle cx={d.cursor.x} cy={d.cursor.y} r={unit * 0.4} fill={n > 1 ? TEAM_COLORS[d.picking] : '#e2a848'} />
              </g>
            )}
          </svg>
        </div>
        {revealed && (
          <ul className="n-reveal flex flex-wrap justify-center gap-[2vw]">
            {dists.map((km, k) =>
              km === null ? null : (
                <li key={k} className="n-md flex items-center gap-[0.8vw] font-display font-semibold">
                  <span className="h-[1.8vw] min-h-3 w-[1.8vw] min-w-3 rounded-full" style={{ background: TEAM_COLORS[k] }} />
                  {n > 1 && s.teamsOn && <span className="text-[var(--n-ink-soft)]">{teamName(s.teamNames[k]!)}</span>}
                  <span className="tabular-nums">{g$.km(Math.round(km))}</span>
                  {n > 1 && Math.round(km) === Math.round(best) && <span className="n-sm text-[var(--n-accent)]">{g$.closest}</span>}
                </li>
              ),
            )}
          </ul>
        )}
      </div>
    </GameFrame>
  );
}

export const pinIt: NightGame = { id: 'pin-it', available: () => triviaAvailable('place'), start, Screen };
