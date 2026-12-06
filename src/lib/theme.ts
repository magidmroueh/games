import { useEffect, useState } from 'react';

export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'games-theme';

/** Browser bar colours. Two <meta name="theme-color"> tags carry these with light/dark media queries. */
export const THEME_COLORS: Record<ResolvedTheme, string> = { light: '#FBF7F2', dark: '#1B1C2A' };

/**
 * Keep the browser bar in step with a manual theme choice. With "system" each meta
 * gets back its own colour and the media query decides; with light/dark both carry it.
 */
export function syncThemeColor(pref: ThemePreference): void {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('meta[name="theme-color"]').forEach((el) => {
    const own: ResolvedTheme = (el.getAttribute('media') ?? '').includes('dark') ? 'dark' : 'light';
    el.setAttribute('content', THEME_COLORS[pref === 'system' ? own : pref]);
  });
}

export function getStoredPreference(): ThemePreference {
  if (typeof localStorage === 'undefined') return 'system';
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    return v === 'light' || v === 'dark' || v === 'system' ? v : 'system';
  } catch {
    return 'system';
  }
}

function systemPrefersDark(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function resolveTheme(pref: ThemePreference): ResolvedTheme {
  if (pref === 'system') return systemPrefersDark() ? 'dark' : 'light';
  return pref;
}

export function applyTheme(theme: ResolvedTheme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', theme);
  document.documentElement.style.colorScheme = theme;
}

export function setPreference(pref: ThemePreference): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, pref);
  } catch {
    /* storage may be unavailable (private mode) */
  }
  applyTheme(resolveTheme(pref));
  syncThemeColor(pref);
}

/** Runs in <head> before first paint so there is no light/dark flash. */
export const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('${THEME_STORAGE_KEY}');
    var pref = (stored === 'light' || stored === 'dark') ? stored : 'system';
    var dark = pref === 'dark' || (pref === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (location.pathname.indexOf('/night') === 0) dark = true; // Game night is always dark
    var theme = dark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
  } catch (e) {}
})();
`.trim();

export function useThemePreference() {
  const [pref, setPrefState] = useState<ThemePreference>('system');

  useEffect(() => {
    setPrefState(getStoredPreference());
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => {
      if (getStoredPreference() === 'system') applyTheme(mq.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  function update(next: ThemePreference) {
    setPrefState(next);
    setPreference(next);
  }

  return { preference: pref, setPreference: update };
}
