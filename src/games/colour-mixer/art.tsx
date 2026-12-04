import { HEX, RAINBOW, type Colour } from './generator';

export function Blob({ colour, size = 40 }: { colour: Colour; size?: number }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <path d="M20 3c9 0 17 6 17 16s-7 18-17 18S3 30 3 20 11 3 20 3Z" fill={HEX[colour]} stroke="var(--ink-mute)" strokeWidth="1.2" strokeOpacity="0.5" />
    </svg>
  );
}

export function RainbowArc({ filled }: { filled: number }) {
  const cx = 100;
  const cy = 104;
  return (
    <svg viewBox="0 0 200 110" className="w-full max-w-[320px]" aria-hidden="true">
      {RAINBOW.map((c, i) => {
        const r = 92 - i * 10;
        return (
          <path key={c} d={`M${cx - r} ${cy} A${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="none"
            stroke={i < filled ? HEX[c] : 'var(--hairline)'} strokeWidth="9" strokeLinecap="round"
            strokeDasharray={i < filled ? undefined : '3 4'} style={{ transition: 'stroke 500ms ease' }} />
        );
      })}
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <circle cx="40" cy="38" r="20" fill={HEX.blue} opacity="0.9" />
      <circle cx="60" cy="38" r="20" fill={HEX.yellow} opacity="0.9" />
      <path d="M50 20.7a20 20 0 0 1 0 34.6 20 20 0 0 1 0-34.6Z" fill={HEX.green} />
    </svg>
  );
}
