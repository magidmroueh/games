/** Pitch radius per tooth: bigger gears have more teeth. */
export const R_PER_TOOTH = 1.6;
const DEPTH = 2.6;

/** A gear outline with `teeth` teeth, centred at 0,0, turned by `angle` radians. */
export function gearPath(teeth: number, angle: number) {
  const r = teeth * R_PER_TOOTH;
  const p = (Math.PI * 2) / teeth;
  const pts: string[] = [];
  for (let k = 0; k < teeth; k++) {
    const a = angle + k * p;
    const at = (rad: number, ang: number) => `${(rad * Math.cos(ang)).toFixed(2)},${(rad * Math.sin(ang)).toFixed(2)}`;
    pts.push(at(r - DEPTH, a - 0.3 * p), at(r + DEPTH, a - 0.16 * p), at(r + DEPTH, a + 0.16 * p), at(r - DEPTH, a + 0.3 * p));
  }
  return `M${pts.join('L')}Z`;
}

export const GEAR_FILL = ['#f2c14e', '#8fbeec', '#a8e2bb', '#d9c2ee'];

/** A curved arrow showing a turning direction around a circle of radius r. */
export function SpinArrow({ cw, r, className }: { cw: boolean; r: number; className?: string }) {
  const a0 = -Math.PI * 0.85, a1 = -Math.PI * 0.15;
  const [s, e] = cw ? [a0, a1] : [a1, a0];
  const x = (a: number) => (r * Math.cos(a)).toFixed(2), y = (a: number) => (r * Math.sin(a)).toFixed(2);
  const tip = e;
  const back = cw ? tip - 0.32 : tip + 0.32;
  return (
    <g className={className} fill="none" stroke="var(--color-accent-500)" strokeWidth={Math.max(1.6, r * 0.07)} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${x(s)} ${y(s)}A${r} ${r} 0 0 ${cw ? 1 : 0} ${x(e)} ${y(e)}`} />
      <path d={`M${((r - r * 0.14) * Math.cos(back)).toFixed(2)} ${((r - r * 0.14) * Math.sin(back)).toFixed(2)}L${x(tip)} ${y(tip)}L${((r + r * 0.14) * Math.cos(back)).toFixed(2)} ${((r + r * 0.14) * Math.sin(back)).toFixed(2)}`} />
    </g>
  );
}

export function Blades({ size, angle }: { size: number; angle: number }) {
  return (
    <g transform={`rotate(${(angle * 180) / Math.PI})`}>
      {[0, 90, 180, 270].map((a) => (
        <path key={a} transform={`rotate(${a})`} d={`M0 0L${size * 0.18} ${-size * 0.2}L${size * 0.12} ${-size}L${-size * 0.06} ${-size * 0.95}Z`} fill="var(--surface)" stroke="var(--ink-soft)" strokeWidth={size * 0.05} strokeLinejoin="round" />
      ))}
      <circle r={size * 0.12} fill="var(--ink-soft)" />
    </g>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <g transform="translate(34 40)"><path d={gearPath(12, 0.1)} fill={GEAR_FILL[0]} stroke="#8a643a" strokeWidth="1" /><Blades size={14} angle={0.3} /></g>
      <g transform="translate(66 40)"><path d={gearPath(8, 0.2)} fill={GEAR_FILL[1]} stroke="#2e6aad" strokeWidth="1" /><circle r="3" fill="var(--surface)" /></g>
    </svg>
  );
}
