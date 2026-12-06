/** Game night sounds: soft Web Audio tones, off by default (a switch on the pause card). */
let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  ctx ??= new Ctor();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq: number, start: number, duration: number, gain = 0.06) {
  const a = audio();
  if (!a) return;
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  const t0 = a.currentTime + start;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export type NightSound = 'tick' | 'reveal' | 'right' | 'end';

export function nightSound(on: boolean, name: NightSound) {
  if (!on) return;
  if (name === 'tick') tone(880, 0, 0.08, 0.035);
  if (name === 'reveal') tone(523.25, 0, 0.4);
  if (name === 'right') {
    tone(523.25, 0, 0.35);
    tone(783.99, 0.1, 0.45);
  }
  if (name === 'end') {
    tone(440, 0, 0.5, 0.07);
    tone(349.23, 0.25, 0.7, 0.07);
  }
}
