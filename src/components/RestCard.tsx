import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Card, Title } from './ui';
import { Icon } from './icons';
import { RestArt } from './art';
import { AdultGate } from './AdultGate';
import { m } from '~/i18n/messages';
import { usePlaytime } from '~/lib/playtime';

/** Shown when play time is used up. Stays until a grown-up unlocks more time. */
export function RestCard({ showHome = false, onUnlocked }: { showHome?: boolean; onUnlocked?: () => void }) {
  const { unlock } = usePlaytime();
  const [asking, setAsking] = useState(false);
  return (
    <Card className="qg-fade-up flex flex-col items-center gap-4 py-8 text-center">
      <RestArt className="h-40 w-40" />
      <Title>{m.rest.title}</Title>
      <p className="text-[15px] text-[var(--ink-soft)]">{m.rest.sub}</p>
      {showHome && (
        <Link
          to="/"
          className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-[var(--action)] px-6 font-display text-[18px] font-semibold text-[var(--ink-on-primary)] shadow-[var(--shadow-sm)]"
        >
          <Icon name="back" />
          {m.common.home}
        </Link>
      )}
      {asking ? (
        <AdultGate
          purpose={m.rest.unlockPurpose}
          onCancel={() => setAsking(false)}
          onPass={() => {
            unlock();
            setAsking(false);
            onUnlocked?.();
          }}
        />
      ) : (
        <button type="button" onClick={() => setAsking(true)} className="min-h-12 px-4 text-[14px] font-medium text-[var(--ink-soft)] underline">
          {m.rest.grownUps}
        </button>
      )}
    </Card>
  );
}
