import type { Species } from './generator';

const FLOWER: Record<Species, string> = { sunflower: '#f4c84a', cactus: '#f2a0c0', bluebell: '#7f9be8' };

/** A plant in a pot at a growth stage 0–4 (fractions grow smoothly). */
export function PotPlant({ species, stage, light }: { species: Species; stage: number; light: 'sun' | 'shade' }) {
  const h = Math.min(4, stage);
  const stemTop = 92 - h * 15;
  const cactus = species === 'cactus';
  return (
    <svg viewBox="0 0 80 130" className="h-full w-full" aria-hidden="true">
      {light === 'sun' ? (
        <circle cx="66" cy="12" r="8" fill="var(--color-secondary-300)" />
      ) : (
        <path d="M50 18h22a6 6 0 0 0 0-12 8 8 0 0 0-15-1 6 6 0 0 0-7 13Z" fill="#c9ccd8" />
      )}
      {h > 0.2 && !cactus && (
        <g style={{ transition: 'all 600ms ease' }}>
          <path d={`M40 96 V${stemTop}`} stroke="var(--color-success-500)" strokeWidth="3" strokeLinecap="round" />
          {h >= 1.5 && <path d={`M40 ${86 - h * 4} c-10 -2 -14 -8 -14 -12 c6 0 12 4 14 12Z`} fill="var(--color-success-400)" />}
          {h >= 2 && <path d={`M40 ${80 - h * 5} c10 -2 14 -8 14 -12 c-6 0 -12 4 -14 12Z`} fill="var(--color-success-300)" />}
          {h >= 3 && h < 4 && <ellipse cx="40" cy={stemTop - 3} rx="4" ry="6" fill="var(--color-success-400)" />}
          {h >= 4 && species === 'sunflower' && (
            <g className="qg-glow" style={{ transformOrigin: `40px ${stemTop}px` }}>
              {Array.from({ length: 10 }, (_, i) => (
                <ellipse key={i} cx="40" cy={stemTop - 9} rx="3.4" ry="8" fill={FLOWER.sunflower} transform={`rotate(${i * 36} 40 ${stemTop})`} />
              ))}
              <circle cx="40" cy={stemTop} r="6" fill="#8a5a2b" />
            </g>
          )}
          {h >= 4 && species === 'bluebell' && (
            <g className="qg-glow" style={{ transformOrigin: `40px ${stemTop}px` }}>
              <path d={`M40 ${stemTop} q10 0 12 8`} stroke="var(--color-success-500)" strokeWidth="2" fill="none" />
              {[0, 1, 2].map((i) => (
                <path key={i} d={`M${34 + i * 7} ${stemTop + 2 + i * 4} q4 -7 8 0 l-1 4 h-6Z`} fill={FLOWER.bluebell} />
              ))}
            </g>
          )}
        </g>
      )}
      {h > 0.2 && cactus && (
        <g>
          <rect x={33} y={96 - h * 13 - 8} width="14" height={h * 13 + 8} rx="7" fill="var(--color-success-400)" />
          {h >= 2 && <path d={`M33 ${90 - h * 4} h-6 a4 4 0 0 1 -4 -4 v-8`} stroke="var(--color-success-400)" strokeWidth="6" strokeLinecap="round" fill="none" />}
          {h >= 4 && <circle cx="40" cy={96 - h * 13 - 9} r="5" fill={FLOWER.cactus} className="qg-glow" />}
        </g>
      )}
      <path d="M18 96h44l-5 30H23Z" fill="#d98a6c" stroke="#a45d42" strokeWidth="1.5" />
      <rect x="15" y="92" width="50" height="8" rx="3" fill="#e39c7f" stroke="#a45d42" strokeWidth="1.5" />
      {h <= 0.2 && <ellipse cx="40" cy="91" rx="4" ry="2.5" fill="#8a5a2b" />}
    </svg>
  );
}

export function WaterDrops({ n }: { n: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-hidden="true">
      {[1, 2, 3].map((i) => (
        <svg key={i} viewBox="0 0 12 16" className="h-4 w-3">
          <path d="M6 1s5 5.5 5 9a5 5 0 0 1-10 0c0-3.5 5-9 5-9Z" fill={i <= n ? 'var(--color-primary-400)' : 'none'} stroke="var(--color-primary-400)" strokeWidth="1.4" />
        </svg>
      ))}
    </span>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      {[22, 50, 78].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 56 V${44 - i * 10}`} stroke="var(--color-success-500)" strokeWidth="2" />
          <path d={`M${x} ${50 - i * 5} c-6 -1 -8 -5 -8 -7 c4 0 7 3 8 7Z`} fill="var(--color-success-400)" />
          {i === 2 && <circle cx={x} cy="22" r="5" fill="#f4c84a" />}
          <path d={`M${x - 10} 56h20l-3 12h-14Z`} fill="#d98a6c" />
        </g>
      ))}
    </svg>
  );
}
