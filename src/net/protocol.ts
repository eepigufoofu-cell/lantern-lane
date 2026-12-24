import { parseLevel, LEVELS } from '../engine/levels';
import type { GameEvent, Input, Item, LevelId, State } from '../engine/types';

export const MAX_PLAYERS = 4;
export const CODE = /^[A-HJ-NP-Z2-9]{5}$/;
export function newCode(): string {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from(crypto.getRandomValues(new Uint8Array(5)), n => letters[n % 32]).join('');
}

export interface Member { id: string; cook: number; here: boolean; playing: boolean }

export type ToServer =
  | { t: 'hello'; create: boolean; cook: number; token?: string; /** This tab owned the token, so it may replace a dead connection. */ mine?: boolean }
  | { t: 'cook'; cook: number }
  | { t: 'level'; level: LevelId }
  | { t: 'start' }
  /** Stops or restarts the kitchen for everyone. Any player in the round may do either. */
  | { t: 'pause'; on: boolean }
  /** One packed input per engine step. `seq` numbers the first of them. */
  | { t: 'in'; seq: number; list: PackedInput[] };

export type ToClient =
  | { t: 'welcome'; you: string; token: string }
  | { t: 'sorry'; why: 'full' | 'missing' | 'replaced' }
  | { t: 'room'; host: string; level: LevelId; members: Member[]; round: number; playing: boolean; /** Who paused the round, or empty. */ paused: string }
  | { t: 'snap'; round: number; acks: Record<string, number>; events: GameEvent[]; s: PackedState };

export type PackedInput = [x: number, y: number, buttons: number];
export const packInput = (i: Input): PackedInput =>
  [Math.round(i.x * 100) / 100, Math.round(i.y * 100) / 100, +i.grab | (+i.work << 1) | (+i.dash << 2) | (+i.light << 3)];

/** Returns null for anything a well-behaved browser would not send. */
export function unpackInput(raw: unknown): Input | null {
  if (!Array.isArray(raw) || raw.length !== 3 || !raw.every(Number.isFinite)) return null;
  const [x, y, b] = raw as number[];
  if (Math.abs(x) > 2 || Math.abs(y) > 2) return null;
  return { x, y, grab: !!(b & 1), work: !!(b & 2), dash: !!(b & 4), light: !!(b & 8) };
}

type PackedTile = [index: number, item: Item | null, progress: number, flare: boolean];
export type PackedState = Omit<State, 'tiles' | 'events'> & { tiles: PackedTile[] };

/** Leaves out what every browser already knows, such as the map. */
export function packState(s: State): PackedState {
  const { tiles, events: _events, ...rest } = s;
  return { ...rest, tiles: tiles.flatMap((t, i): PackedTile[] => t.item || t.progress || t.flare ? [[i, t.item, t.progress, t.flare]] : []) };
}
export function unpackState(p: PackedState): State {
  const { tiles } = parseLevel(LEVELS[p.level].map, p.menu);
  // The extinguisher may have been moved from its usual place.
  for (const t of tiles) t.item = null;
  for (const [i, item, progress, flare] of p.tiles) Object.assign(tiles[i], { item, progress, flare });
  return { ...p, tiles, events: [] };
}
/** Three decimals are plenty for the screen and halve the message size. */
export const encode = (m: ToClient) => JSON.stringify(m, (_, v) => typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);
