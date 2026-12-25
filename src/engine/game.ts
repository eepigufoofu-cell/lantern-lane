import { drawMenu, LEVELS, parseLevel } from './levels';
import { canAdd, foodLabel, ORDER_GAP, PATIENCE, RECIPES, recipeOf, RULES, soupFrom, STEP, FOODS, WRAPS } from './rules';
import type { Bowl, Bridge, Flying, Food, FoodName, GameEvent, Input, Item, LevelId, Player, Prep, RecipeId, State, Tile, TileType } from './types';

export const IDLE: Input = { x: 0, y: 0, grab: false, work: false, dash: false, light: false };

export function createGame(players: { id: string; cook: number }[], seed: number, levelId: LevelId = 'first', chosen?: RecipeId[]): State {
  if (players.length < 1 || players.length > 4) throw new Error('A kitchen holds 1 to 4 players');
  const dice = { rng: seed >>> 0 };
  const menu = chosen ?? drawMenu(levelId, () => random(dice));
  const level = parseLevel(LEVELS[levelId].map, menu);
  return {
    version: 8, level: levelId, menu,
    phase: 'countdown',
    countdown: RULES.countdownSeconds,
    timeLeft: RULES.roundSeconds,
    cols: level.cols, rows: level.rows, tiles: level.tiles,
    bridges: (LEVELS[levelId].bridges ?? []).map(b => {
      const stop = b.stop ?? RULES.bridgeWait;
      return { speed: RULES.bridgeSpeed, ...b, stop, dir: b.to > b.from ? 1 : -1, wait: stop };
    }),
    players: players.map((p, i): Player => ({
      ...p, ...level.starts[i], fx: 0, fy: 1, held: null,
      dashLeft: 0, dashWait: 0, working: false, aim: 0, prevGrab: false, prevWork: false, prevDash: false, prevLight: false, away: false,
    })),
    flying: [], orders: [], recent: [], nextOrderIn: 0, nextOrderId: 1,
    cleanBowls: LEVELS[levelId].bowls ?? RULES.bowls, dirtyBowls: 0, returning: [],
    charge: 0, lit: 0,
    rainIn: level.tiles.some(t => t.type === 'crank') ? RULES.firstRain : -1, rainLeft: 0, awning: false,
    score: 0, served: 0, missed: 0, tips: 0,
    rng: dice.rng, events: [],
  };
}

/** Seeded random number in [0, 1), so a round can be replayed exactly. */
function random(s: { rng: number }): number {
  s.rng = (s.rng + 0x6d2b79f5) >>> 0;
  let t = s.rng;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const tileAt = (s: State, col: number, row: number): Tile | undefined =>
  col < 0 || row < 0 || col >= s.cols || row >= s.rows ? undefined : s.tiles[row * s.cols + col];

/** Moves the game on by dt seconds. Changes `s` in place; `s.events` holds what just happened. */
export function step(s: State, inputs: Record<string, Input>, dt: number): void {
  const lists: Record<string, Input[]> = {};
  for (const p of s.players) lists[p.id] = [inputs[p.id] ?? IDLE];
  stepWith(s, lists, dt);
}

/**
 * As `step`, but each player brings a list of inputs, each worth dt of movement. A room server uses
 * this: a player whose messages are late brings none and stands still, then catches up with two.
 */
export function stepWith(s: State, inputs: Record<string, Input[]>, dt: number): void {
  s.events = [];
  if (s.phase === 'over') return;
  if (s.phase === 'countdown') {
    s.countdown -= dt;
    if (s.countdown > 0) return;
    s.phase = 'playing';
    s.events.push({ type: 'go' });
  }

  s.lit = Math.max(0, s.lit - dt);
  slideBridges(s, s.players, dt);
  for (const p of s.players) for (const input of inputs[p.id] ?? []) movePlayer(s, p, input, dt);
  separatePlayers(s);
  for (const p of s.players) {
    p.working &&= !!inputs[p.id]?.length;
    for (const input of inputs[p.id] ?? []) act(s, p, input, dt);
  }
  fly(s, dt);
  weather(s, dt);
  cook(s, dt);
  updateBowls(s, dt);
  updateOrders(s, dt);

  if (s.timeLeft > RULES.hurrySeconds && s.timeLeft - dt <= RULES.hurrySeconds) s.events.push({ type: 'hurry' });
  s.timeLeft -= dt;
  if (s.timeLeft <= 0) {
    s.timeLeft = 0;
    s.phase = 'over';
    s.events.push({ type: 'over' });
  }
}

/** Moves one cook. Browsers also call this to show their own cook moving without waiting for the server. */
export function movePlayer(s: State, p: Player, input: Input, dt: number) {
  let { x, y } = input;
  const len = Math.hypot(x, y);
  if (len > 1) { x /= len; y /= len; }
  if (len > 0.2) { p.fx = x / Math.hypot(x, y); p.fy = y / Math.hypot(x, y); }

  p.dashWait = Math.max(0, p.dashWait - dt);
  if (input.dash && !p.prevDash && p.dashWait === 0) {
    p.dashLeft = RULES.dashSeconds;
    p.dashWait = RULES.dashRecharge;
    s.events.push({ type: 'dash', x: p.x, y: p.y });
  }
  p.prevDash = input.dash;

  // The work button has nothing to do with food in hand, so a fresh press aims a throw, which goes further the longer it is held.
  if (p.held?.kind !== 'food') p.aim = 0;
  else if (input.work && !p.prevWork) p.aim = RULES.throwNear;
  else if (input.work && p.aim) p.aim = Math.min(RULES.throwReach, p.aim + (RULES.throwReach - RULES.throwNear) / RULES.throwSeconds * dt);
  p.prevWork = input.work;

  if (p.dashLeft > 0) {
    p.dashLeft -= dt;
    p.x += p.fx * RULES.dashSpeed * dt;
    p.y += p.fy * RULES.dashSpeed * dt;
  } else if (len > 0.2) {
    const speed = RULES.walkSpeed * (tileAt(s, Math.floor(p.x), Math.floor(p.y))?.wet ? RULES.puddleSpeed : 1);
    p.x += x * speed * dt;
    p.y += y * speed * dt;
  }
  collide(s, p);
}

/** Moves the bridges on, and carries whichever of these players stand on them. Browsers also call this for their own cook. */
export function slideBridges(s: State, players: Player[], dt: number) {
  for (const b of s.bridges) {
    if (b.wait > 0) { b.wait -= dt; continue; }
    const lo = Math.min(b.from, b.to), hi = Math.max(b.from, b.to), was = b[b.along];
    const next = Math.min(hi, Math.max(lo, was + b.dir * b.speed * dt));
    const aboard = players.filter(p => isAboard(b, p));
    b[b.along] = next;
    for (const p of aboard) p[b.along] += next - was;
    if (next === (b.dir > 0 ? hi : lo)) { b.dir = b.dir > 0 ? -1 : 1; b.wait = b.stop; }
  }
  if (s.bridges.length) for (const p of players) collide(s, p);
}
export const isAboard = (b: Bridge, p: { x: number; y: number }) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;

/** The parts of a tile that block the way: all of it, or for water only what no bridge covers. */
function solid(s: State, t: Tile): { l: number; r: number; u: number; d: number }[] {
  let parts = [{ l: t.col, r: t.col + 1, u: t.row, d: t.row + 1 }];
  if (t.type === 'gap') for (const b of s.bridges) parts = parts.flatMap(q => {
    if (b.x >= q.r || b.x + b.w <= q.l || b.y >= q.d || b.y + b.h <= q.u) return [q];
    return b.along === 'y' ? [{ ...q, d: b.y }, { ...q, u: b.y + b.h }].filter(k => k.d - k.u > 1e-6 && k.u < q.d && k.d > q.u)
      : [{ ...q, r: b.x }, { ...q, l: b.x + b.w }].filter(k => k.r - k.l > 1e-6 && k.l < q.r && k.r > q.l);
  });
  return parts;
}

/** Pushes a cook out of solid tiles. Round cooks slide around corners. */
function collide(s: State, p: Player) {
  const r = RULES.cookRadius;
  p.x = Math.min(s.cols - r, Math.max(r, p.x));
  p.y = Math.min(s.rows - r, Math.max(r, p.y));
  for (let pass = 0; pass < 2; pass++) {
    const c = Math.floor(p.x), w = Math.floor(p.y);
    for (let row = w - 1; row <= w + 1; row++) for (let col = c - 1; col <= c + 1; col++) {
      const t = tileAt(s, col, row);
      if (!t || t.type === 'floor') continue;
      for (const q of solid(s, t)) {
        const nx = Math.min(q.r, Math.max(q.l, p.x)), ny = Math.min(q.d, Math.max(q.u, p.y));
        const dx = p.x - nx, dy = p.y - ny, d = Math.hypot(dx, dy);
        if (d >= r) continue;
        if (d > 1e-6) { p.x = nx + (dx / d) * r; p.y = ny + (dy / d) * r; }
        else {
          const out = [p.x - q.l, q.r - p.x, p.y - q.u, q.d - p.y];
          const side = out.indexOf(Math.min(...out));
          if (side === 0) p.x = q.l - r; else if (side === 1) p.x = q.r + r;
          else if (side === 2) p.y = q.u - r; else p.y = q.d + r;
        }
      }
    }
  }
}

/** Sets a player aside when their connection drops. What they held goes to the nearest free counter. */
export function setAway(s: State, id: string, away: boolean): void {
  const p = s.players.find(q => q.id === id);
  if (!p) return;
  p.away = away;
  p.working = false;
  p.aim = 0;
  if (!away || !p.held) return;
  const far = (t: Tile) => Math.hypot(t.col + 0.5 - p.x, t.row + 0.5 - p.y);
  const spot = s.tiles.filter(t => t.type === 'counter' && !t.item && touchesFloor(s, t)).sort((a, b) => far(a) - far(b))[0];
  if (spot) { spot.item = p.held; spot.progress = 0; }
  else {
    const floor = s.tiles.filter(t => t.type === 'floor' && !t.item).sort((a, b) => far(a) - far(b))[0];
    if (floor) floor.item = p.held;
  }
  p.held = null;
}

/** Whether a cook can stand next to it. */
const touchesFloor = (s: State, t: Tile) =>
  [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([c, r]) => tileAt(s, t.col + c, t.row + r)?.type === 'floor');

function separatePlayers(s: State) {
  const gap = RULES.cookRadius * 2;
  for (let i = 0; i < s.players.length; i++) for (let j = i + 1; j < s.players.length; j++) {
    const a = s.players[i], b = s.players[j];
    if (a.away || b.away) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
    if (d >= gap) continue;
    const ux = d > 1e-6 ? dx / d : 1, uy = d > 1e-6 ? dy / d : 0, push = (gap - d) / 2;
    a.x -= ux * push; a.y -= uy * push; b.x += ux * push; b.y += uy * push;
    collide(s, a); collide(s, b);
  }
}

/** The station a cook would use now: the one within reach closest to straight ahead. */
export function targetOf(s: State, p: Player): Tile | null {
  let best: Tile | null = null, bestScore = 0.55;
  const c = Math.floor(p.x), w = Math.floor(p.y);
  for (let row = w - 1; row <= w + 1; row++) for (let col = c - 1; col <= c + 1; col++) {
    const t = tileAt(s, col, row);
    if (!t || ['floor', 'tree', 'gap'].includes(t.type)) continue;
    const nx = Math.min(col + 1, Math.max(col, p.x)), ny = Math.min(row + 1, Math.max(row, p.y));
    if (Math.hypot(nx - p.x, ny - p.y) > RULES.reach) continue;
    const dx = col + 0.5 - p.x, dy = row + 0.5 - p.y;
    const score = (dx * p.fx + dy * p.fy) / Math.hypot(dx, dy);
    if (score > bestScore) { bestScore = score; best = t; }
  }
  return best;
}

/**
 * Where the grab button reaches when no station will do: something lying on the floor nearby, or,
 * with full hands and no station in front, a clear patch of floor to put it on.
 */
function floorFor(s: State, p: Player, station: Tile | null): { tile: Tile; drop: boolean } | null {
  let best: Tile | null = null, near = 1.05;
  const c = Math.floor(p.x), w = Math.floor(p.y);
  for (let row = w - 1; row <= w + 1; row++) for (let col = c - 1; col <= c + 1; col++) {
    const t = tileAt(s, col, row);
    if (t?.type !== 'floor' || !t.item || !grab(s, p, t, false)) continue;
    // Things in front feel nearer than things behind.
    const dx = col + 0.5 - p.x, dy = row + 0.5 - p.y, d = Math.hypot(dx, dy) - 0.25 * (dx * p.fx + dy * p.fy);
    if (d < near) { near = d; best = t; }
  }
  if (best) return { tile: best, drop: false };
  if (!p.held || station) return null;
  const spots = [tileAt(s, Math.floor(p.x + p.fx * 0.7), Math.floor(p.y + p.fy * 0.7)), tileAt(s, c, w)];
  const free = spots.find(t => t?.type === 'floor' && !t.item);
  return free ? { tile: free, drop: true } : null;
}

/** What each kind of heat turns food into. */
const COOKED: Partial<Record<TileType, Prep>> = { grill: 'grilled', stove: 'cooked', steamer: 'cooked' };
const is = (i: Item | null, food: FoodName, prep: Prep): i is Food => i?.kind === 'food' && i.food === food && i.prep === prep;
const together = (...lists: string[][]) => [...new Set(lists.flat())];

/** What holding the work button does here, if anything. It needs empty hands, except for spraying a fire. */
function workAt(s: State, p: Player, t: Tile): 'chop' | 'wash' | 'spray' | 'crank' | 'send' | null {
  if (t.flare) return p.held?.kind === 'extinguisher' ? 'spray' : null;
  if (p.held) return null;
  if (t.type === 'sink' && s.dirtyBowls > 0) return 'wash';
  if (t.type === 'crank' && !s.awning) return 'crank';
  if (t.type === 'basket' && s.tiles.some(b => b.type === 'basket' && b.item)) return 'send';
  if (t.type === 'board' && t.item?.kind === 'food' && t.item.prep === 'raw' && FOODS[t.item.food].chop) return 'chop';
  return null;
}

/** Works out what the grab button would do. With `commit` false nothing changes. */
function grab(s: State, p: Player, t: Tile, commit: boolean): string | null {
  if (t.flare || t.type === 'sink' || t.type === 'crank') return null;
  const held = p.held;
  const at = { x: t.col + 0.5, y: t.row + 0.5 };
  const emit = (type: 'pickup' | 'putdown' | 'bin' | 'sizzle' | 'refused') =>
    s.events.push({ type, ...at } as GameEvent);
  const place = (item: Item, sound: 'putdown' | 'sizzle') => { t.item = item; t.progress = 0; p.held = null; emit(sound); };

  if (!held) {
    if (t.item) {
      // A pot still waiting for its second half gives the first one back.
      if (t.type === 'stove' && t.item.kind === 'food' && t.item.prep === 'half') {
        const { food: soup, by } = t.item;
        const food = soupFrom(soup);
        if (commit) { p.held = { kind: 'food', food, prep: 'chopped', by }; t.item = null; emit('pickup'); }
        return 'Take out';
      }
      // Soup leaves its pot only in a bowl, unless it is burnt and has to be scraped out.
      if (t.type === 'stove' && t.item.kind === 'food' && t.item.prep !== 'burnt') return null;
      if (commit) { p.held = t.item; t.item = null; t.progress = 0; emit('pickup'); }
      return 'Pick up';
    }
    if (t.type === 'crate') {
      if (commit) { p.held = { kind: 'food', food: t.food!, prep: 'raw', by: [] }; emit('pickup'); }
      return `Take ${foodLabel(t.food!)}`;
    }
    if (t.type === 'rack' && s.cleanBowls > 0) {
      if (commit) { s.cleanBowls--; p.held = { kind: 'bowl', contents: [], by: [] }; emit('pickup'); }
      return 'Take a bowl';
    }
    return null;
  }

  if (t.type === 'bin') {
    if (held.kind === 'extinguisher') return null;
    if (held.kind === 'bowl' && held.contents.length === 0) return null;
    if (commit) { if (held.kind === 'bowl') { held.contents = []; held.by = []; } else p.held = null; emit('bin'); }
    return 'Throw away';
  }

  if (t.type === 'window') {
    if (held.kind !== 'bowl') return null;
    const recipe = recipeOf(held);
    const order = s.orders.find(o => o.recipe === recipe);
    if (!order) {
      if (commit) emit('refused');
      return null;
    }
    if (commit) serve(s, p, order.id, at);
    return 'Serve';
  }

  if (t.type === 'rack') {
    if (held.kind !== 'bowl' || held.contents.length) return null;
    if (commit) { s.cleanBowls++; p.held = null; emit('putdown'); }
    return 'Put back';
  }

  if (t.item) {
    const on: Item = t.item;
    if (on.kind === 'food' && on.prep === 'half' && held.kind === 'food' && held.prep === 'chopped' && FOODS[held.food].soup === on.food) {
      if (commit) place({ kind: 'food', food: on.food, prep: 'raw', by: together(on.by, held.by, [p.id]) }, 'sizzle');
      return 'Add to pot';
    }
    const wrap = WRAPS.find(w => (is(on, w.shell, 'raw') && is(held, w.filling, 'chopped')) || (is(on, w.filling, 'chopped') && is(held, w.shell, 'raw')));
    if (wrap && on.kind === 'food' && held.kind === 'food') {
      if (t.type === 'grill') return null;
      if (commit) place({ kind: 'food', food: wrap.makes, prep: 'raw', by: together(on.by, held.by, [p.id]) }, 'putdown');
      return 'Wrap';
    }
    // Combine food with a bowl, whichever of the two is in hand.
    if (held.kind === 'bowl' && on.kind === 'food' && canAdd(held, on, s.menu)) {
      if (commit) { held.contents.push(on); held.by = together(held.by, [p.id]); t.item = null; t.progress = 0; emit('pickup'); }
      return 'Add to bowl';
    }
    if (held.kind === 'food' && on.kind === 'bowl' && canAdd(on, held, s.menu)) {
      if (commit) { on.contents.push(held); on.by = together(on.by, [p.id]); p.held = null; emit('putdown'); }
      return 'Add to bowl';
    }
    return null;
  }

  if (t.type === 'crate') {
    // An untouched ingredient can go back where it came from.
    if (held.kind !== 'food' || held.food !== t.food || held.prep !== 'raw') return null;
    if (commit) { p.held = null; emit('putdown'); }
    return 'Put back';
  }
  if (t.type === 'grill' || t.type === 'steamer') {
    if (held.kind !== 'food') return null;
    const { heat } = FOODS[held.food], ok = heat?.on === t.type && heat.from === held.prep;
    if (!ok) return null;
    if (commit) { held.by = together(held.by, [p.id]); place(held, 'sizzle'); }
    return t.type === 'grill' ? 'Grill' : 'Steam';
  }
  if (t.type === 'stove') {
    if (held.kind !== 'food') return null;
    const { by } = held;
    const soup = held.prep === 'chopped' && FOODS[held.food].soup;
    if (FOODS[held.food].heat?.on === 'stove' && held.prep === FOODS[held.food].heat!.from) {
      if (commit) { held.by = together(held.by, [p.id]); place(held, 'sizzle'); }
      return 'Boil';
    }
    if (!soup) return null;
    if (commit) place({ kind: 'food', food: soup, prep: 'half', by: together(by, [p.id]) }, 'putdown');
    return 'Add to pot';
  }
  if (t.type === 'board' && held.kind !== 'food') return null;
  if (t.type === 'counter' || t.type === 'board' || t.type === 'basket' || t.type === 'floor') {
    if (commit) place(held, 'putdown');
    return 'Put down';
  }
  return null;
}

/** What each button would do for this player now, for on-screen hints. */
export function hints(s: State, p: Player): { target: Tile | null; grab: string | null; work: string | null; note?: string } {
  const target = targetOf(s, p);
  const work = target && workAt(s, p, target), use = target && grab(s, p, target, false);
  if (target?.flare && !work) return { target, grab: null, work: null, note: 'Fire! Fetch the extinguisher' };
  if (!work && !use) {
    const floor = floorFor(s, p, target);
    // Dropping is always possible in the open, so it gets no hint that would follow the cook around.
    if (floor && !floor.drop) return { target: floor.tile, grab: grab(s, p, floor.tile, false), work: null };
  }
  return { target, grab: use, work: work && `Hold to ${work}` };
}

function act(s: State, p: Player, input: Input, dt: number) {
  if (input.light && !p.prevLight && s.charge >= 1 && s.lit === 0) {
    s.charge = 0;
    s.lit = RULES.lanternSeconds;
    s.events.push({ type: 'lit' });
  }
  p.prevLight = input.light;

  const pressed = input.grab && !p.prevGrab;
  p.prevGrab = input.grab;
  p.working = false;
  const t = targetOf(s, p);
  if (pressed) {
    p.aim = 0;
    if (t && (grab(s, p, t, false) || (t.type === 'window' && p.held?.kind === 'bowl'))) { grab(s, p, t, true); return; }
    const floor = floorFor(s, p, t);
    if (floor) grab(s, p, floor.tile, true);
    return;
  }
  if (p.aim && !input.work && p.held?.kind === 'food') {
    s.flying.push({ item: p.held, x: p.x, y: p.y, fx: p.fx, fy: p.fy, gone: 0, reach: p.aim, by: p.id });
    p.held = null;
    p.aim = 0;
    s.events.push({ type: 'throw', x: p.x, y: p.y });
    return;
  }
  if (!t) return;

  const job = input.work ? workAt(s, p, t) : null;
  if (!job) return;
  p.working = true;
  const at = { x: t.col + 0.5, y: t.row + 0.5 };
  const before = Math.floor(t.progress / 0.25);
  t.progress += dt * (s.lit > 0 && (job === 'chop' || job === 'wash') ? RULES.lanternSpeed : 1);
  if (Math.floor(t.progress / 0.25) > before) s.events.push({ type: job === 'chop' ? 'chop' : job === 'wash' ? 'splash' : job === 'spray' ? 'spray' : 'creak', ...at });
  if (job === 'chop' && t.progress >= RULES.chopSeconds && t.item?.kind === 'food') {
    t.item.prep = 'chopped';
    t.item.by = together(t.item.by, [p.id]);
    t.progress = 0;
    s.events.push({ type: 'chopped', ...at });
  } else if (job === 'wash' && t.progress >= RULES.washSeconds) {
    t.progress = 0;
    s.dirtyBowls--;
    s.cleanBowls++;
    s.events.push({ type: 'washed', ...at });
  } else if (job === 'spray' && t.progress >= RULES.spraySeconds) {
    t.progress = 0;
    t.flare = false;
    s.events.push({ type: 'doused', ...at });
  } else if (job === 'crank' && t.progress >= RULES.crankSeconds) {
    t.progress = 0;
    s.awning = true;
    s.events.push({ type: 'awning', ...at });
  } else if (job === 'send' && t.progress >= RULES.sendSeconds) {
    // Both baskets hang on one line, so they change places.
    const [a, b] = s.tiles.filter(q => q.type === 'basket');
    [a.item, b.item] = [b.item, a.item];
    a.progress = b.progress = 0;
    s.events.push({ type: 'sent', ...at });
  }
}

/**
 * Where thrown food comes down if this is as far as it goes, or null while it flies on. It passes over
 * everything except a place that can use it, and stops at the kitchen's edge or at the end of its reach.
 */
function comesDown(s: State, f: Flying): Tile | null {
  const hand = { ...s.players.find(p => p.id === f.by)!, held: f.item };
  const under = tileAt(s, Math.floor(f.x), Math.floor(f.y));
  if (under && canUse(s, hand, under)) return under;
  const ahead = tileAt(s, Math.floor(f.x + f.fx * 0.2), Math.floor(f.y + f.fy * 0.2));
  if (f.gone < f.reach && ahead) return null;
  const free = (t: Tile) => (t.type === 'floor' || (t.type === 'counter' && touchesFloor(s, t))) && !t.item;
  if (under && free(under)) return under;
  const far = (t: Tile) => Math.hypot(t.col + 0.5 - f.x, t.row + 0.5 - f.y);
  return s.tiles.filter(free).sort((a, b) => far(a) - far(b))[0] ?? null;
}
/** Whether what this player holds would be put to work here, rather than just lie there. */
function canUse(s: State, p: Player, t: Tile): boolean {
  const use = grab(s, p, t, false), food = p.held as Food;
  if (!use) return false;
  if (t.type === 'grill' || t.type === 'stove' || t.type === 'steamer') return true;
  if (t.type === 'bin') return food.prep === 'burnt';
  if (t.type === 'board' && !t.item) return food.prep === 'raw' && !!FOODS[food.food].chop;
  return use === 'Add to bowl' || use === 'Wrap';
}

/** Where a throw would land now if nobody caught it, or a tap if not aiming, for the marker on screen. */
export function aimOf(s: State, p: Player): Tile | null {
  if (p.held?.kind !== 'food') return null;
  const f: Flying = { item: p.held, x: p.x, y: p.y, fx: p.fx, fy: p.fy, gone: 0, reach: p.aim || RULES.throwNear, by: p.id };
  for (;;) {
    glide(f, RULES.throwSpeed * STEP);
    const t = comesDown(s, f);
    if (t || f.gone >= f.reach) return t;
  }
}
function glide(f: Flying, by: number) { f.x += f.fx * by; f.y += f.fy * by; f.gone += by; }

/** Moves thrown food on. Another cook with room for it catches it, unless busy with something. */
function fly(s: State, dt: number) {
  s.flying = s.flying.filter(f => {
    glide(f, RULES.throwSpeed * dt);
    const at = { x: f.x, y: f.y };
    for (const p of s.players) {
      if (p.id === f.by || p.away || p.working || Math.hypot(p.x - f.x, p.y - f.y) > RULES.catchReach) continue;
      if (!p.held) p.held = f.item;
      else if (p.held.kind === 'bowl' && canAdd(p.held, f.item, s.menu)) { p.held.contents.push(f.item); p.held.by = together(p.held.by, [p.id, f.by]); }
      else continue;
      s.events.push({ type: 'caught', ...at });
      return false;
    }
    const t = comesDown(s, f);
    // With no free spot anywhere it waits in the air, so nothing is ever lost.
    if (!t) return true;
    grab(s, { ...s.players.find(p => p.id === f.by)!, held: f.item }, t, true);
    return false;
  });
}

/** Rain comes and goes. It puts out uncovered heat, and the awning folds itself away afterwards. */
function weather(s: State, dt: number) {
  if (s.rainIn < 0) return;
  if (s.rainLeft > 0) {
    s.rainLeft = Math.max(0, s.rainLeft - dt);
    if (s.rainLeft === 0) { s.awning = false; s.rainIn = RULES.drySeconds; s.events.push({ type: 'dry' }); }
  } else {
    s.rainIn = Math.max(0, s.rainIn - dt);
    if (s.rainIn === 0) { s.rainLeft = RULES.rainSeconds; s.events.push({ type: 'rain' }); }
  }
}

function serve(s: State, p: Player, orderId: number, at: { x: number; y: number }) {
  const i = s.orders.findIndex(o => o.id === orderId);
  const [order] = s.orders.splice(i, 1);
  const tip = Math.round((RULES.maxTip * order.left) / order.patience);
  const points = RECIPES[order.recipe].points + tip;
  s.score += points;
  s.tips += tip;
  s.served++;
  s.returning.push(RULES.bowlReturnSeconds);
  const bowl = p.held as Bowl;
  const cooks = together(bowl.by, [p.id], ...bowl.contents.map(f => f.by));
  if (cooks.length > 1 || s.players.length === 1) {
    const was = s.charge;
    s.charge = Math.min(1, s.charge + RULES.lanternStep);
    if (was < 1 && s.charge === 1) s.events.push({ type: 'charged' });
  }
  p.held = null;
  s.events.push({ type: 'served', ...at, points });
}

function cook(s: State, dt: number) {
  for (const t of s.tiles) {
    const done = COOKED[t.type];
    if (!done) continue;
    if (s.rainLeft > 0 && !s.awning) {
      if (t.flare) { t.flare = false; t.progress = 0; }
      continue;
    }
    if (t.flare || t.item?.kind !== 'food' || t.item.prep === 'half') continue;
    const cooking = t.item.prep !== done && t.item.prep !== 'burnt';
    // Lantern light cooks at double speed and keeps finished food from burning.
    if (cooking) t.progress += dt * (s.lit > 0 ? RULES.lanternSpeed : 1);
    else if (s.lit === 0) t.progress += dt;
    const at = { x: t.col + 0.5, y: t.row + 0.5 };
    if (cooking && t.progress >= RULES.cookSeconds) {
      t.item.prep = done;
      t.progress = RULES.cookSeconds;
      s.events.push({ type: 'cooked', ...at });
    } else if (t.item.prep === done && t.progress >= RULES.burnSeconds) {
      t.item.prep = 'burnt';
      s.events.push({ type: 'burnt', ...at });
    } else if (t.item.prep === 'burnt' && t.progress >= RULES.flareSeconds) {
      t.item = null;
      t.progress = 0;
      t.flare = true;
      s.events.push({ type: 'flare', ...at });
    }
  }
}

function updateBowls(s: State, dt: number) {
  s.returning = s.returning.map(t => t - dt);
  s.dirtyBowls += s.returning.filter(t => t <= 0).length;
  s.returning = s.returning.filter(t => t > 0);
}

/** Any dish on the menu, but not the same one three times running. */
function nextDish(s: State): RecipeId {
  const [a, b] = s.recent.slice(-2);
  const from = a && a === b ? s.menu.filter(r => r !== a) : s.menu;
  const pick = from[Math.floor(random(s) * from.length)] ?? s.menu[0];
  s.recent = [...s.recent, pick].slice(-2);
  return pick;
}

function updateOrders(s: State, dt: number) {
  for (const o of s.orders) o.left -= dt;
  const expired = s.orders.filter(o => o.left <= 0).length;
  if (expired) {
    s.orders = s.orders.filter(o => o.left > 0);
    s.missed += expired;
    s.charge = Math.max(0, s.charge - RULES.lanternStep * expired);
    s.score = Math.max(0, s.score - RULES.expiredPenalty * expired);
    s.events.push({ type: 'expired' });
  }

  s.nextOrderIn -= dt;
  if (s.orders.length < RULES.minOrders) s.nextOrderIn = Math.min(s.nextOrderIn, RULES.refillSeconds);
  if (s.nextOrderIn <= 0 && s.orders.length < RULES.maxOrders) {
    const team = s.players.length - 1, pace = LEVELS[s.level].pace ?? 1, patience = PATIENCE[team] * pace;
    s.orders.push({ id: s.nextOrderId++, recipe: nextDish(s), left: patience, patience });
    s.nextOrderIn = ORDER_GAP[team] * pace;
    s.events.push({ type: 'neworder' });
  }
}
