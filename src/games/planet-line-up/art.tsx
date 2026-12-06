import { useId } from 'react';
import type { PlanetId } from '~/content/space.types';

/** Every body that has a picture: the eight planets and the Moon. */
export type BodyId = PlanetId | 'moon';

/**
 * Original, simple planet pictures centred on (0, 0) with radius `r`, in each planet's
 * well-known colours: grey Mercury, cream Venus, blue Earth, red Mars, banded Jupiter with
 * its red spot, golden Saturn with rings, pale cyan Uranus, deep blue Neptune.
 */
export function Body({ id, r }: { id: BodyId; r: number }) {
  const clip = useId();
  const inside = (children: React.ReactNode) => (
    <>
      <defs>
        <clipPath id={clip}>
          <circle r={r} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clip})`}>{children}</g>
    </>
  );
  const shade = <circle r={r} fill="none" stroke="#00000026" strokeWidth={Math.max(0.8, r * 0.08)} />;
  const s = r / 10; // drawn on a radius-10 grid below
  switch (id) {
    case 'mercury':
      return (
        <g>
          <circle r={r} fill="#a59f98" />
          {inside(
            <g transform={`scale(${s})`} fill="#857f78">
              <circle cx="-4" cy="-3" r="2.2" />
              <circle cx="3.5" cy="2" r="2.8" />
              <circle cx="-2" cy="5" r="1.5" />
              <circle cx="5" cy="-5" r="1.2" />
            </g>,
          )}
          {shade}
        </g>
      );
    case 'venus':
      return (
        <g>
          <circle r={r} fill="#e9cf8e" />
          {inside(
            <g transform={`scale(${s})`} fill="none" stroke="#d3ae63" strokeWidth="1.6" strokeLinecap="round">
              <path d="M-10 -4c4-2 8 2 12 0s6-2 8-1" />
              <path d="M-9 3c3-1 6 2 10 0s6-1 9 0" />
            </g>,
          )}
          {shade}
        </g>
      );
    case 'earth':
      return (
        <g>
          <circle r={r} fill="#3d7fd0" />
          {inside(
            <g transform={`scale(${s})`}>
              <path d="M-7 -6c3-2 6-1 6 2s-3 3-2 6-2 5-4 3-3-6-2-8 1-2 2-3Z" fill="#5aa95b" />
              <path d="M2 -3c3-1 7 0 7 3s-3 2-4 5-3 3-4 1 0-3-1-5 0-3 2-4Z" fill="#5aa95b" />
              <path d="M-6 -9h12v2.4h-12Z" fill="#f3f6f8" />
              <path d="M-5 7.5c3 1 6 1 9 0" stroke="#f3f6f8" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            </g>,
          )}
          {shade}
        </g>
      );
    case 'mars':
      return (
        <g>
          <circle r={r} fill="#c9573a" />
          {inside(
            <g transform={`scale(${s})`}>
              <path d="M-8 1c3-2 6 1 9-1s5 0 7 2v3c-3 1-5-1-8 0s-6 1-8-1Z" fill="#a5422b" />
              <circle cx="3" cy="-4" r="1.8" fill="#a5422b" />
              <path d="M-5 -9.2c3-1.6 7-1.6 10 0v1.8h-10Z" fill="#f6efe9" />
            </g>,
          )}
          {shade}
        </g>
      );
    case 'jupiter':
      return (
        <g>
          <circle r={r} fill="#e3c39d" />
          {inside(
            <g transform={`scale(${s})`}>
              <rect x="-10" y="-7.5" width="20" height="2.2" fill="#b98457" />
              <rect x="-10" y="-2.4" width="20" height="2.6" fill="#c99366" />
              <rect x="-10" y="2.6" width="20" height="2" fill="#b98457" />
              <rect x="-10" y="6.4" width="20" height="1.6" fill="#c99366" />
              <ellipse cx="3.6" cy="3.6" rx="2.4" ry="1.4" fill="#c4553a" />
            </g>,
          )}
          {shade}
        </g>
      );
    case 'saturn':
      return (
        <g>
          <g transform={`scale(${s}) rotate(-14)`}>
            <path d="M-17 0a17 4.6 0 0 1 34 0" fill="none" stroke="#c7a76a" strokeWidth="2.6" />
          </g>
          <circle r={r} fill="#ead39c" />
          {inside(
            <g transform={`scale(${s})`}>
              <rect x="-10" y="-6" width="20" height="1.6" fill="#d8bc7c" />
              <rect x="-10" y="3" width="20" height="1.8" fill="#d8bc7c" />
            </g>,
          )}
          {shade}
          <g transform={`scale(${s}) rotate(-14)`}>
            <path d="M17 0a17 4.6 0 0 1 -34 0" fill="none" stroke="#c7a76a" strokeWidth="2.6" />
          </g>
        </g>
      );
    case 'uranus':
      return (
        <g>
          <circle r={r} fill="#a5dcdf" />
          {inside(
            <g transform={`scale(${s})`}>
              <rect x="-10" y="-1" width="20" height="2" fill="#8ccbd0" />
            </g>,
          )}
          {shade}
        </g>
      );
    case 'neptune':
      return (
        <g>
          <circle r={r} fill="#3f63c6" />
          {inside(
            <g transform={`scale(${s})`}>
              <rect x="-10" y="-5" width="20" height="1.6" fill="#5679d6" />
              <ellipse cx="-3" cy="2.5" rx="2.2" ry="1.3" fill="#2a479b" />
            </g>,
          )}
          {shade}
        </g>
      );
    case 'moon':
      return (
        <g>
          <circle r={r} fill="#d6d2cb" />
          {inside(
            <g transform={`scale(${s})`} fill="#b7b2aa">
              <circle cx="-3" cy="-3" r="2.4" />
              <circle cx="4" cy="1" r="1.8" />
              <circle cx="-1" cy="5" r="1.4" />
            </g>,
          )}
          {shade}
        </g>
      );
  }
}

/** A small sun: a glowing disc with soft rays. */
export function Sun({ r }: { r: number }) {
  return (
    <g>
      <circle r={r * 1.35} fill="#ffd34d" opacity="0.25" />
      <circle r={r} fill="#ffc93c" />
      <circle r={r * 0.7} fill="#ffdc6e" />
    </g>
  );
}

export function Thumb() {
  return (
    <svg viewBox="0 0 100 75" className="h-full w-full" aria-hidden="true">
      <g transform="translate(-6 38)"><Sun r={22} /></g>
      <path d="M22 38H96" stroke="var(--ink-mute)" strokeWidth="1.2" strokeDasharray="2 3" opacity="0.6" />
      <g transform="translate(25 38)"><Body id="mercury" r={2.6} /></g>
      <g transform="translate(33 38)"><Body id="venus" r={3.8} /></g>
      <g transform="translate(42.5 38)"><Body id="earth" r={4} /></g>
      <g transform="translate(51 38)"><Body id="mars" r={3} /></g>
      <g transform="translate(66 38)"><Body id="jupiter" r={9} /></g>
      <g transform="translate(88 38)"><Body id="saturn" r={7} /></g>
    </svg>
  );
}
