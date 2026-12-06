import { getProgress } from '~/lib/useProgress';

/**
 * A soft sine "drop" that holds for a chosen length, so long and short drops sound different.
 * Respects the sound setting, and the AudioContext is only created inside a tap.
 */
let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  ctx ??= new Ctor();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Call inside a tap so later drops (played from timers) may sound, as iOS needs. */
export function unlockDrops() {
  if (getProgress().sound) audio();
}

export const DROP_FREQ = 523.25; // C5

export function playDrop(seconds: number, freq = DROP_FREQ) {
  if (!getProgress().sound) return;
  const a = audio();
  if (!a) return;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  const t0 = a.currentTime;
  const end = t0 + Math.max(0.12, seconds);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(0.06, t0 + 0.03);
  g.gain.setValueAtTime(0.06, Math.max(t0 + 0.04, end - 0.1));
  g.gain.exponentialRampToValueAtTime(0.0001, end);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(end + 0.05);
}
