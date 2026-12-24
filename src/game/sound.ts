import type { GameEvent } from '../engine/types';

let ctx: AudioContext | null = null;
export const audio = () => ctx;
export let muted = false;
export const setMuted = (m: boolean) => { muted = m; };

/** Browsers only allow sound after a click, so this is called from the start button. */
export function unlockSound() {
  try { ctx ??= new AudioContext(); if (ctx.state !== 'running') void ctx.resume(); } catch { /* the game plays fine without sound */ }
}

function tone(freq: number, length: number, opts: { to?: number; type?: OscillatorType; gain?: number; at?: number } = {}) {
  if (!ctx || muted) return;
  const t = ctx.currentTime + (opts.at ?? 0), o = ctx.createOscillator(), g = ctx.createGain();
  o.type = opts.type ?? 'triangle';
  o.frequency.setValueAtTime(freq, t);
  if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, t + length);
  g.gain.setValueAtTime(opts.gain ?? 0.12, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + length);
}

function noise(length: number, freq: number, gain: number) {
  if (!ctx || muted) return;
  const b = ctx.createBuffer(1, ctx.sampleRate * length, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = gain;
  s.connect(f).connect(g).connect(ctx.destination); s.start();
}

export function play(e: GameEvent) {
  switch (e.type) {
    case 'pickup': return tone(420, 0.09, { to: 620 });
    case 'putdown': return tone(300, 0.09, { to: 200 });
    case 'chop': return noise(0.05, 1800, 0.35);
    case 'chopped': return tone(660, 0.14, { to: 880 });
    case 'sizzle': return noise(0.5, 4200, 0.2);
    case 'cooked': tone(784, 0.2); return tone(1047, 0.3, { at: 0.12 });
    case 'burnt': return tone(180, 0.45, { to: 70, type: 'sawtooth', gain: 0.08 });
    case 'splash': return noise(0.12, 900, 0.22);
    case 'spray': return noise(0.3, 3200, 0.22);
    case 'washed': return tone(880, 0.16, { to: 1175 });
    case 'flare': noise(0.6, 500, 0.5); return tone(140, 0.5, { to: 60, type: 'sawtooth', gain: 0.1 });
    case 'doused': return noise(0.4, 2600, 0.25);
    case 'charged': [659, 880, 1175].forEach((f, i) => tone(f, 0.25, { at: i * 0.09 })); return;
    case 'lit': [440, 554, 659, 880, 1109].forEach((f, i) => tone(f, 0.5, { at: i * 0.05 })); return;
    case 'creak': return tone(260, 0.1, { to: 330, type: 'square', gain: 0.03 });
    case 'awning': return tone(330, 0.35, { to: 660 });
    case 'sent': return tone(520, 0.3, { to: 780 });
    case 'rain': return noise(1.4, 1200, 0.4);
    case 'dry': return tone(700, 0.4, { to: 1000, gain: 0.08 });
    case 'bin': return tone(200, 0.16, { to: 90 });
    case 'throw': return noise(0.2, 1500, 0.22);
    case 'caught': return tone(560, 0.1, { to: 840 });
    case 'dash': return noise(0.14, 700, 0.25);
    case 'refused': tone(230, 0.1, { type: 'square', gain: 0.05 }); return tone(190, 0.16, { type: 'square', gain: 0.05, at: 0.11 });
    case 'served': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, { at: i * 0.07 })); return;
    case 'neworder': tone(988, 0.12, { gain: 0.07 }); return tone(740, 0.18, { gain: 0.07, at: 0.1 });
    case 'expired': return tone(330, 0.5, { to: 150 });
    case 'go': return tone(880, 0.4);
    case 'hurry': [880, 880, 1175].forEach((f, i) => tone(f, 0.16, { at: i * 0.13, type: 'square', gain: 0.06 })); return;
    case 'over': [784, 659, 523].forEach((f, i) => tone(f, 0.35, { at: i * 0.16 })); return;
  }
}
