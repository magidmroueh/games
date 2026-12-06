import type { ReactNode } from 'react';
import type { CalmIdea, InnerWeather } from '~/content/feelings.types';

const INK = 'var(--ink-soft)';
const CLOUD = 'M-13 9a7 7 0 0 1-1-14a10 10 0 0 1 19-3a8 8 0 0 1 9 17Z';
const SUN = 'var(--color-secondary-300)';
const SKY = 'var(--color-primary-300)';
const GREY = 'var(--color-neutral-300)';

/** Soft weather pictures. The storm is a calm grey cloud with a small, friendly flash. */
const WEATHER: Record<InnerWeather, ReactNode> = {
  sunny: (
    <>
      <circle r="9" fill={SUN} stroke="none" />
      <path d="M0-18v4M0 14v4M-18 0h4M14 0h4M-12.7-12.7l2.8 2.8M9.9 9.9l2.8 2.8M12.7-12.7l-2.8 2.8M-9.9 9.9l-2.8 2.8" stroke={SUN} strokeWidth="2.6" />
    </>
  ),
  cloudy: (
    <>
      <circle cx="9" cy="-9" r="6" fill={SUN} stroke="none" />
      <path d={CLOUD} fill="var(--surface)" />
    </>
  ),
  foggy: (
    <>
      <path d={CLOUD} transform="translate(0 -6)" fill={GREY} opacity="0.7" />
      <path d="M-17 7h26M-11 12h28M-17 17h22" stroke={GREY} strokeWidth="2.6" />
    </>
  ),
  rainy: (
    <>
      <path d={CLOUD} transform="translate(0 -5)" fill="var(--surface)" />
      <path d="M-9 9l-2 5M0 9l-2 5M9 9l-2 5" stroke={SKY} strokeWidth="2.6" />
    </>
  ),
  stormy: (
    <>
      <path d={CLOUD} transform="translate(0 -6)" fill={GREY} />
      <path d="M1 4l-5 7h5l-3 7 8-9h-5l3-5Z" fill={SUN} stroke="none" />
    </>
  ),
  windy: (
    <path d="M-18-6h20a5 5 0 1 0-5-5M-18 1h28a5 5 0 1 1-5 5M-14 9h12" stroke={SKY} strokeWidth="2.6" />
  ),
};

export function WeatherArt({ weather, className = 'h-12 w-12' }: { weather: InnerWeather; className?: string }) {
  return (
    <svg viewBox="-24 -24 48 48" className={className} aria-hidden="true">
      <g fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {WEATHER[weather]}
      </g>
    </svg>
  );
}

const IDEA: Record<CalmIdea, ReactNode> = {
  breath: (
    <>
      <circle cx="-8" cy="0" r="9" fill="var(--color-warning-100)" />
      <path d="M-5 -2h.1M-4 4q-2 1-3 0" />
      <path d="M4 -4q6-2 12 0M4 2q8 0 14 2M4 8q6 2 10 0" stroke={SKY} strokeWidth="2.2" />
    </>
  ),
  water: (
    <>
      <path d="M-8-14h16l-2 28h-12Z" fill="var(--surface)" />
      <path d="M-7.3-4h14.6l-1.3 18h-12Z" fill={SKY} stroke="none" opacity="0.8" />
      <path d="M-8-14h16l-2 28h-12Z" />
    </>
  ),
  stretch: (
    <>
      <circle cy="-9" r="4" fill="var(--color-success-200)" />
      <path d="M-12-18l8 12h8l8-12M0-5v11M0 6l-6 12M0 6l6 12" />
    </>
  ),
  draw: (
    <>
      <rect x="-15" y="-13" width="24" height="24" rx="3" fill="var(--surface)" />
      <path d="M-10 4q4-10 8-2t8-6" stroke="var(--color-accent-400)" strokeWidth="2.2" />
      <path d="M6 16l2-6 9-9 4 4-9 9Z" fill={SUN} />
    </>
  ),
  hug: (
    <>
      <circle cx="-6" cy="-9" r="5" fill="var(--color-accent-200)" />
      <circle cx="6" cy="-7" r="4.5" fill="var(--color-success-200)" />
      <path d="M-14 16v-9a8 8 0 0 1 16 0" fill="var(--color-accent-200)" />
      <path d="M-1 16v-7a7 7 0 0 1 14 0v7" fill="var(--color-success-200)" />
      <path d="M-8 4q8 6 15 0" stroke="var(--color-accent-400)" strokeWidth="2.4" />
    </>
  ),
  grownUp: (
    <>
      <circle cx="-8" cy="-12" r="5" fill="var(--color-primary-200)" />
      <path d="M-16 18V3a8 8 0 0 1 16 0v15" fill="var(--color-primary-200)" />
      <circle cx="9" cy="-1" r="4" fill={SUN} />
      <path d="M3 18v-7a6 6 0 0 1 12 0v7" fill={SUN} />
      <path d="M8-18h10a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3h-6l-4 3Z" fill="var(--surface)" />
    </>
  ),
};

export function IdeaArt({ idea, className = 'h-12 w-12' }: { idea: CalmIdea; className?: string }) {
  return (
    <svg viewBox="-24 -24 48 48" className={className} aria-hidden="true">
      <g fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {IDEA[idea]}
      </g>
    </svg>
  );
}

export function Thumb() {
  const row: InnerWeather[] = ['sunny', 'cloudy', 'rainy', 'windy', 'sunny'];
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <circle cx="50" cy="30" r="22" fill="var(--surface)" opacity="0.6" />
      <g transform="translate(50 30) scale(0.8)" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {WEATHER.cloudy}
      </g>
      {row.map((w, i) => (
        <g key={i} transform={`translate(${26 + i * 12} 64) scale(0.22)`} fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          {WEATHER[w]}
        </g>
      ))}
    </svg>
  );
}
