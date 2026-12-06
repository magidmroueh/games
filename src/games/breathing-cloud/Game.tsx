import { useEffect, useRef, useState } from 'react';
import type { GameProps } from '../types';
import { BREATH_CHOICES, breathAt, totalMs, type Phase } from './generator';
import { CloudArt } from './art';
import { PillButton, Prompt } from '~/components/ui';
import { Icon } from '~/components/icons';
import { prefersReducedMotion } from '~/lib/motion';
import { m } from '~/i18n/messages';
import { cn } from '~/lib/utils';

const t = m.play.breathingCloud;

type Stage = 'choose' | 'breathing' | 'rest';

/** How the cloud looks at a given fullness (0 … 1). Reduced motion keeps its size and only glows softer or brighter. */
function cloudStyle(size: number, still: boolean) {
  return still
    ? { transform: 'scale(0.9)', opacity: String(0.35 + 0.65 * size) }
    : { transform: `scale(${0.6 + 0.4 * size})`, opacity: '1' };
}

export function Game(_props: GameProps) {
  const [stage, setStage] = useState<Stage>('choose');
  const [breaths, setBreaths] = useState<number>(BREATH_CHOICES[0]);
  const [phase, setPhase] = useState<Phase>('in');
  const [done, setDone] = useState(0);
  const cloudRef = useRef<HTMLDivElement>(null);

  // The guided breath: a quiet clock that only moves the cloud. Nothing on screen counts down.
  useEffect(() => {
    if (stage !== 'breathing') return;
    const still = prefersReducedMotion();
    let elapsed = 0;
    let last = performance.now();
    let raf = 0;
    let shown: Phase | null = null;
    let shownDone = -1;
    const frame = (now: number) => {
      // A hidden tab pauses the breath instead of jumping ahead.
      elapsed += Math.min(now - last, 250);
      last = now;
      const s = breathAt(elapsed, breaths);
      const el = cloudRef.current;
      if (el) Object.assign(el.style, cloudStyle(s.size, still));
      if (s.phase !== shown) setPhase((shown = s.phase));
      if (s.done !== shownDone) setDone((shownDone = s.done));
      if (elapsed >= totalMs(breaths)) {
        setStage('rest');
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [stage, breaths]);

  const start = (n: number) => {
    setBreaths(n);
    setPhase('in');
    setDone(0);
    setStage('breathing');
  };

  if (stage === 'choose') {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-5 py-2">
        <Prompt icon={<Icon name="cloud" />}>{t.choose}</Prompt>
        <CloudArt className="w-[190px] opacity-90" />
        <div className="flex gap-3" role="group" aria-label={t.choose}>
          {BREATH_CHOICES.map((n) => (
            <button key={n} type="button" onClick={() => start(n)} aria-label={t.breaths(n)}
              className="flex h-16 w-16 flex-col items-center justify-center rounded-[var(--radius-lg)] border-2 border-[var(--hairline)] bg-[var(--surface)] font-display text-[24px] font-semibold text-[var(--ink)] shadow-[var(--shadow-sm)] active:scale-[0.97]">
              {n}
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (stage === 'rest') {
    return (
      <div className="qg-fade-up flex flex-1 flex-col items-center justify-center gap-4 py-2 text-center">
        <Prompt icon={<Icon name="moon" />}>{t.restTitle}</Prompt>
        <CloudArt resting className="w-[200px] opacity-80" />
        <p className="text-[16px] text-[var(--ink-soft)]">{t.restSub}</p>
        <Dots total={breaths} done={breaths} />
        <PillButton variant="soft" onClick={() => setStage('choose')}>
          <Icon name="repeat" />
          {t.again}
        </PillButton>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 py-2">
      <Prompt icon={<Icon name="cloud" />}>{phase === 'out' ? t.breatheOut : t.breatheIn}</Prompt>
      <div className="flex h-[200px] w-full items-center justify-center" aria-hidden="true">
        <div ref={cloudRef} style={cloudStyle(0, prefersReducedMotion())} className="will-change-transform">
          <CloudArt className="w-[240px] max-w-[80vw]" />
        </div>
      </div>
      <Dots total={breaths} done={done} />
      <PillButton variant="soft" className="px-5" onClick={() => setStage('choose')} aria-label={t.stop}>
        <Icon name="stop" />
        {t.stop}
      </PillButton>
    </div>
  );
}

/** Breaths done so far, as a small quiet row of dots. */
function Dots({ total, done }: { total: number; done: number }) {
  return (
    <div className="flex max-w-[260px] flex-wrap justify-center gap-1.5" role="img" aria-label={t.done(done, total)}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cn('h-2.5 w-2.5 rounded-full transition-colors duration-700',
          i < done ? 'bg-[var(--color-primary-400)]' : 'bg-[var(--surface)]/80 ring-1 ring-[var(--ink-mute)]/40')} />
      ))}
    </div>
  );
}
