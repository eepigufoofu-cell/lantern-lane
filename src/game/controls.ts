import type { Input } from '../engine/types';

/** What one player holds: the whole keyboard, one side of a shared keyboard, or a gamepad. */
export type Device = 'keys' | 'left' | 'right' | `pad${number}`;

interface KeySet { move: Record<string, [number, number]>; grab: string[]; work: string[]; dash: string[]; light: string[] }
const WASD: KeySet['move'] = { KeyW: [0, -1], KeyS: [0, 1], KeyA: [-1, 0], KeyD: [1, 0] };
const ARROWS: KeySet['move'] = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
const SETS: Record<'keys' | 'left' | 'right', KeySet> = {
  keys: { move: { ...WASD, ...ARROWS }, grab: ['KeyE', 'Space'], work: ['KeyF'], dash: ['ShiftLeft', 'ShiftRight'], light: ['KeyQ'] },
  left: { move: WASD, grab: ['KeyE', 'Space'], work: ['KeyF'], dash: ['ShiftLeft'], light: ['KeyQ'] },
  right: { move: ARROWS, grab: ['Slash'], work: ['Period'], dash: ['ShiftRight'], light: ['Comma'] },
};
const GAME_KEYS = new Set(Object.values(SETS).flatMap(s => [...Object.keys(s.move), ...s.grab, ...s.work, ...s.dash, ...s.light]));

/** Button names for on-screen hints. */
export function labels(d: Device) {
  if (d === 'right') return { name: 'Right keyboard', grab: '/', work: '.', light: ',' };
  if (d === 'left' || d === 'keys') return { name: d === 'keys' ? 'Keyboard' : 'Left keyboard', grab: 'E', work: 'F', light: 'Q' };
  return { name: `Gamepad ${padIndex(d) + 1}`, grab: 'A', work: 'X', light: 'Y' };
}
export const padIndex = (d: Device) => d.startsWith('pad') ? Number(d.slice(3)) : -1;

const held = new Set<string>();
/** Presses not yet seen by the engine, so a very quick tap is never lost. */
const tapped = new Set<string>();
/** Pads whose buttons were down when a screen closed. They count again once let go. */
const waiting = new Set<number>();

export function listen(isPlaying: () => boolean) {
  addEventListener('keydown', e => {
    if (!GAME_KEYS.has(e.code) || !isPlaying() || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    if (!e.repeat) { held.add(e.code); tapped.add(e.code); }
  });
  addEventListener('keyup', e => held.delete(e.code));
  addEventListener('blur', releaseAll);
}
export function releaseAll() {
  held.clear(); tapped.clear();
  for (const p of pads()) if (p.buttons.some(b => b.pressed)) waiting.add(p.index);
}

export function pads(): Gamepad[] {
  try { return [...navigator.getGamepads()].filter((p): p is Gamepad => !!p?.connected); } catch { return []; }
}

export const NOTHING: Input = { x: 0, y: 0, grab: false, work: false, dash: false, light: false };

function readKeys(set: KeySet): Input {
  const on = (codes: string[]) => codes.some(c => held.has(c) || tapped.has(c));
  const input: Input = { x: 0, y: 0, grab: on(set.grab), work: on(set.work), dash: on(set.dash), light: on(set.light) };
  for (const [code, [x, y]] of Object.entries(set.move)) if (held.has(code)) { input.x += x; input.y += y; }
  input.x = Math.sign(input.x); input.y = Math.sign(input.y);
  return input;
}

function stick(pad: Gamepad): [number, number] {
  const down = (i: number) => +!!pad.buttons[i]?.pressed;
  const x = (pad.axes[0] ?? 0) + down(15) - down(14), y = (pad.axes[1] ?? 0) + down(13) - down(12);
  return Math.hypot(x, y) > 0.3 ? [x, y] : [0, 0];
}

function readPad(pad: Gamepad): Input {
  const [x, y] = stick(pad);
  if (waiting.has(pad.index)) {
    if (pad.buttons.some(b => b.pressed)) return { ...NOTHING, x, y };
    waiting.delete(pad.index);
  }
  const down = (i: number) => !!pad.buttons[i]?.pressed;
  return { x, y, grab: down(0), dash: down(1), work: down(2), light: down(3) };
}

/** Reads every player's device for one engine step. */
export function readDevices(devices: Device[]): Input[] {
  const all = pads();
  const out = devices.map(d => {
    if (d === 'keys' || d === 'left' || d === 'right') return readKeys(SETS[d]);
    const pad = all.find(p => p.index === padIndex(d));
    return pad ? readPad(pad) : NOTHING;
  });
  tapped.clear();
  return out;
}

/** A player on their own can switch freely between the keyboard and any gamepad. */
export function readAnything(): Input {
  const [input] = readDevices(['keys']);
  for (const pad of pads()) {
    const p = readPad(pad);
    if (p.x || p.y) { input.x = p.x; input.y = p.y; }
    input.grab ||= p.grab; input.work ||= p.work; input.dash ||= p.dash; input.light ||= p.light;
  }
  return input;
}

/** Which side of a shared keyboard a key belongs to. */
export function sideOf(code: string): 'left' | 'right' | null {
  for (const side of ['left', 'right'] as const) {
    const s = SETS[side];
    if (code in s.move || [s.grab, s.work, s.dash, s.light].some(k => k.includes(code))) return side;
  }
  return null;
}

/** Why gamepads cannot work here, or null if they can. */
export function padProblem(): string | null {
  try {
    if (typeof navigator.getGamepads !== 'function') throw new Error();
    navigator.getGamepads();
    return null;
  } catch {
    return isSecureContext ? 'This page is not allowed to use gamepads.' : 'This browser only allows gamepads on https or localhost.';
  }
}

/** `any` is every button, whatever the browser calls it, since some gamepads number theirs differently. */
export type PadPress = 'any' | 'a' | 'b' | 'start' | 'up' | 'down' | 'left' | 'right';
const before = new Map<number, Set<PadPress>>();
/** Menu presses that began since the last call, for each gamepad. Call once per frame. */
export function padPresses(): { index: number; pressed: PadPress[] }[] {
  return pads().map(pad => {
    const [x, y] = stick(pad), now = new Set<PadPress>();
    if (pad.buttons.some(b => b.pressed)) now.add('any');
    if (pad.buttons[0]?.pressed) now.add('a');
    if (pad.buttons[1]?.pressed) now.add('b');
    if (pad.buttons[9]?.pressed) now.add('start');
    if (Math.abs(y) > 0.6 && Math.abs(y) >= Math.abs(x)) now.add(y < 0 ? 'up' : 'down');
    else if (Math.abs(x) > 0.6) now.add(x < 0 ? 'left' : 'right');
    // A pad seen for the first time appears because a button was pressed, so that press counts.
    const old = before.get(pad.index) ?? new Set<PadPress>();
    before.set(pad.index, now);
    return { index: pad.index, pressed: [...now].filter(p => !old.has(p)) };
  });
}
