import { useEffect, useRef } from 'react';
import { m } from '~/i18n/messages';
import { applyTheme, getStoredPreference, resolveTheme, syncThemeColor } from '~/lib/theme';
import { NightProvider, useNight } from './store';
import { useFocusGrid } from './ui/useFocusGrid';
import { backStep } from './core/flow';
import { Lobby } from './ui/Lobby';
import { Panels } from './ui/Panels';
import { NIGHT_GAMES } from './games/registry';

const t = m.night;

/** Game night always runs dark, whatever the kids' theme setting is. */
function useAlwaysDark() {
  useEffect(() => {
    applyTheme('dark');
    syncThemeColor('dark');
    return () => {
      const pref = getStoredPreference();
      applyTheme(resolveTheme(pref));
      syncThemeColor(pref);
    };
  }, []);
}

/**
 * The remote's Back button: one extra history entry with the same URL catches it, so Back steps
 * back inside the app instead of leaving. Only "Leave" on the lobby's confirmation really leaves.
 */
function useBackGuard(onBack: () => void) {
  const backRef = useRef(onBack);
  useEffect(() => {
    backRef.current = onBack;
  });
  useEffect(() => {
    let leaving = false;
    const guard = () => window.history.pushState({ ...(window.history.state ?? {}), nightGuard: true }, '', window.location.href);
    if (!window.history.state?.nightGuard) guard();
    const onPop = () => {
      if (leaving) return;
      guard();
      backRef.current();
    };
    const onLeave = () => {
      leaving = true;
      window.removeEventListener('popstate', onPop);
      const before = window.location.href;
      window.history.go(-2);
      // Opened straight on /night with nothing behind it: go to the kids' home page instead.
      window.setTimeout(() => {
        if (window.location.href === before) window.location.assign('/');
      }, 600);
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('night:leave', onLeave);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('night:leave', onLeave);
    };
  }, []);
}

function Night() {
  const { s, set, ready } = useNight();
  const root = useRef<HTMLDivElement>(null);
  const back = () => set((x) => backStep(x));
  useAlwaysDark();
  useFocusGrid(root, back);
  useBackGuard(back);
  const Screen = s.game ? NIGHT_GAMES[s.game.id].Screen : null;
  return (
    <div ref={root} className="night" data-night="">
      <div className="night-safe">
        {!ready ? (
          <p className="n-md m-auto text-[var(--n-ink-mute)]">{t.loading}</p>
        ) : Screen ? (
          <Screen key={s.game!.id} />
        ) : (
          <Lobby />
        )}
      </div>
      {ready && <Panels />}
      <div className="night-portrait">
        <p className="font-display text-[22px] font-semibold leading-snug">{t.portrait}</p>
      </div>
    </div>
  );
}

export function NightApp() {
  return (
    <NightProvider>
      <Night />
    </NightProvider>
  );
}
