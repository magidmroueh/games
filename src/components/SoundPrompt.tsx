import { useState } from 'react';
import { Card, PillButton } from './ui';
import { m } from '~/i18n/messages';
import { unlockAudio } from '~/lib/sound';
import { useProgress } from '~/lib/useProgress';

/**
 * For games marked [sound]: one calm "Turn on sound?" choice when the game opens while sound is off.
 * "Yes" turns on the app-wide sound setting inside the tap (so audio may start); "Not now" just hides it.
 * Games must stay fully playable without sound.
 */
/** "Not now" is remembered per game until the app reloads, so it doesn't return with every new puzzle. */
const dismissedFor = new Set<string>();
const here = () => (typeof location === 'undefined' ? '' : location.pathname);

export function SoundPrompt() {
  const { state, setSound } = useProgress();
  const [dismissed, setDismissed] = useState(() => dismissedFor.has(here()));
  if (state.sound || dismissed) return null;
  return (
    <Card className="qg-fade-up flex w-full flex-col items-center gap-3 p-4 text-center" role="group" aria-label={m.soundPrompt.ask}>
      <p className="font-display text-[18px] font-semibold text-[var(--ink)]">{m.soundPrompt.ask}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <PillButton
          onClick={() => {
            unlockAudio();
            setSound(true);
          }}
        >
          {m.soundPrompt.yes}
        </PillButton>
        <PillButton
          variant="soft"
          onClick={() => {
            dismissedFor.add(here());
            setDismissed(true);
          }}
        >
          {m.soundPrompt.no}
        </PillButton>
      </div>
    </Card>
  );
}
