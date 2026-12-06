import type { SVGProps } from 'react';

/** Original line icons, 24px grid, drawn with currentColor. */
const paths = {
  back: <path d="M15 5 8 12l7 7" />,
  next: <path d="M5 12h14M13 6l6 6-6 6" />,
  gear: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2 5.5 5.5" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  tap: (
    <>
      <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11" />
      <path d="M12 10.5V9a1.5 1.5 0 0 1 3 0v2M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.5a6 6 0 0 1-4.6-2.2L5 16.2a1.5 1.5 0 0 1 2.3-1.9L9 16" />
    </>
  ),
  drag: (
    <>
      <path d="M12 3v18M3 12h18" />
      <path d="m9 6 3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  star: <path d="m12 3 2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7Z" />,
  drop: <path d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5Z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
    </>
  ),
  moon: <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z" />,
  cloud: <path d="M7 18h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.1 4.5 4.5 0 0 0 7 18Z" />,
  scale: (
    <>
      <path d="M12 4v16M7 20h10M4 8h16" />
      <path d="m4 8-2.5 6h5Zm16 0-2.5 6h5Z" />
    </>
  ),
  sprout: (
    <>
      <path d="M12 21v-9" />
      <path d="M12 12c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5ZM12 14c0-3.2-2.4-5.2-5.6-5.2 0 3.2 2.4 5.2 5.6 5.2Z" />
    </>
  ),
  thermo: (
    <>
      <path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0Z" />
      <path d="M12 9v7" />
    </>
  ),
  palette: (
    <>
      <circle cx="9" cy="10" r="5.5" />
      <circle cx="15" cy="10" r="5.5" />
      <circle cx="12" cy="15" r="5.5" />
    </>
  ),
  pattern: <path d="M4 4h4v16H4zM10 4h4v16h-4zM16 4h4v16h-4z" />,
  question: (
    <>
      <path d="M9.2 9a3 3 0 1 1 4.3 2.7c-.9.5-1.5 1.1-1.5 2.1v.4" />
      <circle cx="12" cy="18" r=".6" fill="currentColor" />
    </>
  ),
  boat: (
    <>
      <path d="M3.5 15h17l-2.5 4.5H6Z" />
      <path d="M12 3v12M12 4l6 9h-6" />
    </>
  ),
  play: <path d="M8 5.5v13l10-6.5Z" />,
  undo: <path d="M8 8H15a5 5 0 0 1 0 10H9M8 8l3-3M8 8l3 3" />,
  repeat: <path d="M17 3l3 3-3 3M20 6H8a4 4 0 0 0-4 4v1M7 21l-3-3 3-3M4 18h12a4 4 0 0 0 4-4v-1" />,
  snow: <path d="M12 2.5v19M3.8 7.25l16.4 9.5M3.8 16.75l16.4-9.5M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5" />,
  save: <path d="M5 4h11l3 3v13H5Z M8 4v5h7V4 M8 20v-6h8v6" />,
  trash: <path d="M5 7h14M9 7V4.5h6V7M7 7l1 13h8l1-13" />,
  pot: (
    <>
      <path d="M6 12h12l-1.5 8h-9Z" />
      <path d="M12 12V7M12 7c0-2 1.5-3.5 3.5-3.5M12 8c0-1.8-1.3-3-3-3" />
    </>
  ),
  arrowUp: <path d="M12 19V5M6 11l6-6 6 6" />,
  arrowDown: <path d="M12 5v14M6 13l6 6 6-6" />,
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  pour: (
    <>
      <path d="M5 8h8v10a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z" />
      <path d="M13 9l5-3M18 6v6" />
    </>
  ),
  water: <path d="M3 15c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M3 19c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0M12 3s3.5 3.7 3.5 6.2a3.5 3.5 0 0 1-7 0C8.5 6.7 12 3 12 3Z" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  pencil: <path d="M4 20l1-4L16 5l3 3L8 19ZM14 7l3 3" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  eraser: <path d="m14.5 4.5 5 5-9 9H6l-2.5-2.5a1.4 1.4 0 0 1 0-2ZM9 10l5 5M10.5 18.5H20" />,
  stop: <rect x="6.5" y="6.5" width="11" height="11" rx="2.5" />,
  bulb: (
    <>
      <path d="M9 18h6M10 21h4" />
      <path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3Z" />
    </>
  ),
  expand: <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />,
  shrink: <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />,
  smile: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.5 14a4.5 4.5 0 0 0 7 0M9.5 9.5h.01M14.5 9.5h.01" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5Z" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.5 2.6 3.5 5.6 3.5 9s-1 6.4-3.5 9c-2.5-2.6-3.5-5.6-3.5-9s1-6.4 3.5-9Z" />
    </>
  ),
  mirror: (
    <>
      <path d="M12 3v2.5M12 9v2.5M12 15v2.5M12 21v0" />
      <path d="M9 6.5 3.5 18H9ZM15 6.5 20.5 18H15Z" />
    </>
  ),
  tiles: <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />,
  turn: <path d="M19 12a7 7 0 1 1-2.05-4.95M19 4v4h-4" />,
  pinwheel: <path d="M12 12V3.5L7 8ZM12 12h8.5L16 7ZM12 12v8.5L17 16ZM12 12H3.5L8 17Z" />,
  note: <path d="M9 18V6l10-2v12M9 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM19 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z" />,
  listen: <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4ZM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />,
  stairs: <path d="M3 20h5v-5h5v-5h5V5h3" />,
  basket: (
    <>
      <path d="M3.5 10h17l-2 9.5h-13Z" />
      <path d="M8 10l3-6M16 10l-3-6M9.5 13.5v3M14.5 13.5v3" />
    </>
  ),
  bridge: <path d="M2.5 9h19M4 9l4 6 4-6 4 6 4-6M8 15h8M2.5 9v10M21.5 9v10" />,
  tower: <path d="M7 20.5h10M8 20.5v-5h8v5M9 15.5v-4.5h6v4.5M10 11V7h4v4M12 7V3.5" />,
  lever: <path d="M3 15.5l18-6M12 12.5l-3 7h6ZM3.5 9.5h4v4.5" />,
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, className, ...rest }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className ?? 'h-5 w-5'}
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}
