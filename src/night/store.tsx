import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { defaultState, restore, serialize, STORAGE_KEY, type NightState } from './core/state';

type Setter = (fn: (s: NightState) => NightState) => void;
const Ctx = createContext<{ s: NightState; set: Setter; ready: boolean } | null>(null);

/** One store for the whole evening, saved to localStorage on every change. */
export function NightProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<NightState>(defaultState);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);
  useEffect(() => {
    let raw: unknown = null;
    try {
      raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    } catch {
      /* storage blocked or damaged: start fresh */
    }
    setS(restore(raw));
    loaded.current = true;
    setReady(true);
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, serialize(s));
    } catch {
      /* full or blocked: the evening still works, it just won't survive a reload */
    }
  }, [s]);
  const set = useCallback<Setter>((fn) => setS((prev) => fn(prev)), []);
  return <Ctx.Provider value={{ s, set, ready }}>{children}</Ctx.Provider>;
}

export function useNight() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useNight outside NightProvider');
  return v;
}
