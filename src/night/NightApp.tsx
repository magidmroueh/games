import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { m } from '~/i18n/messages';
import { applyTheme, getStoredPreference, resolveTheme, syncThemeColor } from '~/lib/theme';
import { createRng } from '~/lib/rng';
import { cn } from '~/lib/utils';
import { focusDefault, topLayer, useFocusGrid } from './ui/useFocusGrid';
import { pickFresh } from './core/picker';
import { buildPool, type QuestionCard } from './content/questions';

const t = m.night;
const STORE = 'night-trivia-v1';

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
 * The remote's Back button: one extra history entry with the same URL catches it, so Back asks
 * "Leave game night?" instead of leaving. Only "Leave" really leaves.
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

/** A focus layer: the screen, or the leave question over it. Focus jumps to its default when `focusKey` changes. */
function Layer({ focusKey, className, children }: { focusKey: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el && topLayer(el.closest<HTMLElement>('.night')) === el) focusDefault(el);
  }, [focusKey]);
  return (
    <div ref={ref} data-layer="" className={className}>
      {children}
    </div>
  );
}

function Button({ children, onClick, primary, autoFocus }: { children: ReactNode; onClick: () => void; primary?: boolean; autoFocus?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-autofocus={autoFocus ? '' : undefined}
      className={cn('n-btn', primary ? 'bg-[var(--n-accent)] text-[#2a1a06]' : 'bg-[var(--n-elevated)] text-[var(--n-ink)]')}
    >
      {children}
    </button>
  );
}

interface Saved {
  current: string | null;
  revealed: boolean;
  used: string[];
}

const load = (): Saved => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORE) ?? 'null') as Saved | null;
    if (raw && Array.isArray(raw.used)) return raw;
  } catch {
    // Unreadable save: start fresh.
  }
  return { current: null, revealed: false, used: [] };
};

/** Picks a random question nobody has seen yet; once every question has been seen, starts over. */
export function nextQuestion(pool: readonly QuestionCard[], used: readonly string[], seed: number) {
  const { picked, used: nextUsed } = pickFresh(pool, used, 1, createRng(seed));
  return { card: picked[0] ?? null, used: nextUsed };
}

function Night() {
  const pool = useMemo(
    () => buildPool({ when: t.askWhen, trueOrFalse: t.askTrueOrFalse, film: t.askFilm, yes: t.true, no: t.false, about: t.aboutYear }),
    [],
  );
  const root = useRef<HTMLDivElement>(null);
  const [saved, setSaved] = useState<Saved | null>(null);
  const [leaving, setLeaving] = useState(false);

  const save = (s: Saved) => {
    setSaved(s);
    try {
      localStorage.setItem(STORE, JSON.stringify(s));
    } catch {
      // Private mode or full storage: play on without saving.
    }
  };
  const next = (from: Saved) => {
    const { card, used } = nextQuestion(pool, from.used, Date.now());
    save({ current: card?.id ?? null, revealed: false, used });
  };

  useEffect(() => {
    const s = load();
    if (s.current && pool.some((q) => q.id === s.current)) setSaved(s);
    else next(s);
    // Once, on open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useAlwaysDark();
  const back = () => setLeaving((x) => !x);
  useFocusGrid(root, back);
  useBackGuard(back);

  const card = saved ? pool.find((q) => q.id === saved.current) : undefined;
  const topic = card ? t.topics[card.topic] : '';

  return (
    <div ref={root} className="night" data-night="">
      <div className="night-safe">
        {!saved ? (
          <p className="n-md m-auto text-[var(--n-ink-mute)]">{t.loading}</p>
        ) : !card ? (
          <Layer focusKey="empty" className="m-auto flex flex-col items-center gap-[4vh] text-center">
            <p className="n-lg font-display font-semibold">{t.noQuestions}</p>
            <Button primary autoFocus onClick={() => window.dispatchEvent(new Event('night:leave'))}>
              {t.leaveYes}
            </Button>
          </Layer>
        ) : (
          <Layer focusKey={`${card.id}-${saved.revealed}`} className="flex h-full flex-col">
            <header className="flex items-baseline justify-between gap-[2vw]">
              <h1 className="n-md font-display font-semibold text-[var(--n-ink-soft)]">{t.name}</h1>
              <p className="n-sm font-medium uppercase tracking-[0.12em] text-[var(--n-accent)]">{topic}</p>
            </header>
            <main key={card.id} className="n-in flex min-h-0 flex-1 flex-col items-center justify-center gap-[3vh] overflow-y-auto text-center">
              {card.ask && <p className="n-sm font-medium uppercase tracking-[0.12em] text-[var(--n-ink-mute)]">{card.ask}</p>}
              <p className="n-q max-w-[80vw] font-display font-semibold">{card.question}</p>
              {saved.revealed && (
                <div className="n-reveal flex flex-col items-center gap-[1.5vh]">
                  <p className="n-lg font-display font-bold text-[var(--n-accent)]">{card.answer}</p>
                  {card.detail && <p className="n-md max-w-[70vw] text-[var(--n-ink-soft)]">{card.detail}</p>}
                </div>
              )}
            </main>
            <footer className="flex justify-center">
              {saved.revealed ? (
                <Button primary autoFocus onClick={() => next(saved)}>
                  {t.nextQuestion}
                </Button>
              ) : (
                <Button primary autoFocus onClick={() => save({ ...saved, revealed: true })}>
                  {t.showAnswer}
                </Button>
              )}
            </footer>
          </Layer>
        )}
      </div>
      {leaving && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/60">
          <Layer focusKey="leave" className="n-card flex flex-col items-center gap-[4vh] p-[5vh_5vw]">
            <p className="n-lg font-display font-semibold">{t.leave}</p>
            <div className="flex gap-[2vw]">
              <Button primary autoFocus onClick={() => setLeaving(false)}>
                {t.stay}
              </Button>
              <Button onClick={() => window.dispatchEvent(new Event('night:leave'))}>{t.leaveYes}</Button>
            </div>
          </Layer>
        </div>
      )}
      <div className="night-portrait">
        <p className="font-display text-[22px] font-semibold leading-snug">{t.portrait}</p>
      </div>
    </div>
  );
}

export function NightApp() {
  return <Night />;
}
