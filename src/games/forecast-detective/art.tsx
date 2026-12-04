import type { Sky, Temp, Weather, Wind } from './generator';

const SUN = 'var(--color-secondary-300)';
const CLOUD = 'var(--surface)';
const DARK = '#7a7f99';
const RAIN = 'var(--color-primary-400)';

function Cloud({ x, y, s = 1, fill = CLOUD }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <path transform={`translate(${x} ${y}) scale(${s})`} d="M-18 8h36a9 9 0 0 0 0-18 13 13 0 0 0-24-3A10 10 0 0 0-18 8Z"
      fill={fill} stroke="var(--ink-mute)" strokeWidth={1.5 / s} />
  );
}

export function TempClue({ temp }: { temp: Temp }) {
  const level = { cold: 12, mild: 30, hot: 46 }[temp];
  const color = { cold: 'var(--color-primary-400)', mild: 'var(--color-success-400)', hot: 'var(--color-warning-400)' }[temp];
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <rect x="26" y="4" width="12" height="44" rx="6" fill="var(--surface)" stroke="var(--ink-mute)" strokeWidth="2" />
      <circle cx="32" cy="52" r="9" fill={color} stroke="var(--ink-mute)" strokeWidth="2" />
      <rect x="29" y={48 - level} width="6" height={level + 2} rx="3" fill={color} />
      {temp === 'cold' && <path d="M48 14v12M42 17l12 6M42 23l12-6" stroke="var(--color-primary-400)" strokeWidth="2" strokeLinecap="round" />}
      {temp === 'hot' && <circle cx="50" cy="16" r="6" fill={SUN} />}
    </svg>
  );
}

export function WindClue({ wind }: { wind: Wind }) {
  const angle = { calm: 70, breezy: 30, windy: 0 }[wind];
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      <path d="M12 6v54" stroke="var(--ink-mute)" strokeWidth="3" strokeLinecap="round" />
      <g transform={`rotate(${angle} 12 12)`}>
        <path d="M12 6 L50 9 L50 17 L12 20 Z" fill="var(--color-warning-400)" stroke="var(--ink-mute)" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M24 7v12M36 8v10" stroke="var(--surface)" strokeWidth="3" />
      </g>
      {wind !== 'calm' && <path d="M22 36h22a4 4 0 1 0-4-4" fill="none" stroke="var(--ink-mute)" strokeWidth="2" strokeLinecap="round" />}
      {wind === 'windy' && <path d="M18 46h30a4 4 0 1 1-4 4" fill="none" stroke="var(--ink-mute)" strokeWidth="2" strokeLinecap="round" />}
    </svg>
  );
}

export function SkyClue({ sky }: { sky: Sky }) {
  return (
    <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
      {(sky === 'clear' || sky === 'puffy') && <circle cx={sky === 'clear' ? 32 : 22} cy="24" r="12" fill={SUN} />}
      {sky === 'puffy' && <Cloud x={38} y={34} s={0.9} />}
      {sky === 'dark' && (
        <>
          <Cloud x={26} y={26} s={1} fill={DARK} />
          <Cloud x={40} y={36} s={0.9} fill="#8c91a9" />
        </>
      )}
      {sky === 'low' && (
        <g stroke="var(--ink-mute)" strokeWidth="4" strokeLinecap="round" opacity="0.6">
          <path d="M8 22h40M16 32h40M8 42h36M18 52h32" />
        </g>
      )}
    </svg>
  );
}

export function WeatherIcon({ weather }: { weather: Weather }) {
  return (
    <svg viewBox="0 0 64 64" className="h-12 w-12" aria-hidden="true">
      {(weather === 'sunny' || weather === 'windy') && <circle cx={weather === 'windy' ? 22 : 32} cy={weather === 'windy' ? 22 : 32} r="13" fill={SUN} />}
      {weather === 'sunny' && (
        <path d="M32 8v6M32 50v6M8 32h6M50 32h6M15 15l4 4M45 45l4 4M15 49l4-4M45 19l4-4" stroke="var(--color-secondary-400)" strokeWidth="3" strokeLinecap="round" />
      )}
      {weather === 'windy' && (
        <path d="M14 40h30a6 6 0 1 0-6-6M10 50h40a5 5 0 1 1-5 5" fill="none" stroke="var(--ink-soft)" strokeWidth="3" strokeLinecap="round" />
      )}
      {weather === 'cloudy' && (
        <>
          <Cloud x={26} y={28} s={1} fill="#d9dce8" />
          <Cloud x={38} y={38} s={1} />
        </>
      )}
      {(weather === 'rain' || weather === 'snow' || weather === 'storm') && <Cloud x={32} y={26} s={1.2} fill={weather === 'storm' ? DARK : '#d9dce8'} />}
      {weather === 'rain' && <path d="M22 44l-3 8M32 44l-3 8M42 44l-3 8" stroke={RAIN} strokeWidth="3" strokeLinecap="round" />}
      {weather === 'snow' && (
        <g fill="var(--color-primary-300)">
          <circle cx="22" cy="48" r="3" /><circle cx="32" cy="54" r="3" /><circle cx="42" cy="48" r="3" />
        </g>
      )}
      {weather === 'storm' && <path d="M34 38l-6 10h7l-4 10" fill="none" stroke="var(--color-secondary-400)" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />}
      {weather === 'fog' && (
        <g stroke="var(--ink-mute)" strokeWidth="4" strokeLinecap="round" opacity="0.7">
          <path d="M10 24h36M18 34h36M10 44h40" />
        </g>
      )}
    </svg>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <circle cx="40" cy="32" r="16" fill="none" stroke="var(--ink-soft)" strokeWidth="4" />
      <path d="M52 44l14 14" stroke="var(--ink-soft)" strokeWidth="5" strokeLinecap="round" />
      <circle cx="40" cy="32" r="12" fill="var(--color-primary-100)" />
      <circle cx="36" cy="29" r="5" fill={SUN} />
      <path d="M34 38h12a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9-1 3.5 3.5 0 0 0-3 8Z" fill={CLOUD} />
    </svg>
  );
}
