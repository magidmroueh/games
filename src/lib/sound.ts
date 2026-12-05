import { getProgress } from './useProgress';

/**
 * Optional, very soft tones made with Web Audio (no audio files).
 * Off by default; only plays when the grown-up turns it on in settings.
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

function tone(freq: number, start: number, duration: number, gain = 0.05, type: OscillatorType = 'sine') {
  const a = audio();
  if (!a) return;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  const t0 = a.currentTime + start;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.04);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export type SoundName = 'tap' | 'correct' | 'done';

export function playSound(name: SoundName) {
  if (!getProgress().sound) return;
  if (name === 'tap') tone(660, 0, 0.18, 0.025);
  if (name === 'correct') {
    tone(523.25, 0, 0.5);
    tone(659.25, 0.12, 0.55);
  }
  if (name === 'done') {
    tone(392, 0, 0.6);
    tone(523.25, 0.18, 0.6);
    tone(659.25, 0.36, 0.8);
  }
}

/**
 * One soft musical note (rain music). Plays only when sound is on, and only ever
 * from a tap or a loop the child started with a tap.
 */
export function playNote(freq: number) {
  if (!getProgress().sound) return;
  tone(freq, 0, 0.9, 0.06, 'triangle');
}

/** Wake the audio context inside a tap so later notes can play (iOS needs this). */
export function unlockAudio() {
  audio();
}
