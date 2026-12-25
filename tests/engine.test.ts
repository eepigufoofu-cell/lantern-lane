import { beforeEach, describe, expect, it } from 'vitest';
import { createGame, hints, IDLE, isAboard, step, targetOf, tileAt } from '../src/engine/game';
import { LEVEL_ORDER, LEVELS, possible } from '../src/engine/levels';
import { DISH_SETS, FOODS, ORDER_GAP, RECIPES, RULES, soupFrom, WRAPS, starsFor, STEP } from '../src/engine/rules';
import type { Food, Input, Item, State, Tile } from '../src/engine/types';
import { bot } from './bot';

let s: State;
const FIRST_MENU = ['garden', 'skewers'] as const, FESTIVAL_MENU = ['garden', 'skewers', 'soup', 'dumplings'] as const;
const run = (seconds: number, input: Partial<Input> = {}) => {
  for (let i = 0; i < Math.round(seconds / STEP); i++) step(s, { a: { ...IDLE, ...input } }, STEP);
};
const tap = () => { step(s, { a: { ...IDLE, grab: true } }, STEP); step(s, { a: IDLE }, STEP); };
/** Stands the cook next to a station, looking at it. */
const face = (col: number, row: number, fx: number, fy: number) =>
  Object.assign(s.players[0], { x: col + .5 - fx, y: row + .5 - fy, fx, fy });
const food = (f: Food['food'], prep: Food['prep'], ...by: string[]): Food => ({ kind: 'food', food: f, prep, by });
const hold = (i: Item | null) => { s.players[0].held = i; };
const garden = (): Item => ({ kind: 'bowl', by: [], contents: [food('tomato', 'chopped'), food('greens', 'chopped')] });

beforeEach(() => {
  s = createGame([{ id: 'a', cook: 0 }], 7, 'first', [...FIRST_MENU]);
  run(RULES.countdownSeconds + STEP);
});

describe('round', () => {
  it('counts down, plays for 3 minutes, then stops', () => {
    expect(s.phase).toBe('playing');
    run(RULES.roundSeconds - 1);
    expect(s.phase).toBe('playing');
    run(1.1);
    expect(s.phase).toBe('over');
    const end = JSON.stringify(s.players);
    run(1, { x: 1 });
    expect(JSON.stringify(s.players)).toBe(end);
  });
  it('ignores movement during the countdown', () => {
    s = createGame([{ id: 'a', cook: 0 }], 7, 'first', [...FIRST_MENU]);
    const { x } = s.players[0];
    run(1, { x: 1 });
    expect(s.players[0].x).toBe(x);
  });
  it('survives a JSON round trip and stays deterministic', () => {
    run(5, { x: 1 });
    const copy: State = JSON.parse(JSON.stringify(s));
    run(40, { y: 1 });
    const first = JSON.stringify(s);
    s = copy;
    run(40, { y: 1 });
    expect(JSON.stringify(s)).toBe(first);
  });
  it('rejects more than 4 players', () => {
    expect(() => createGame([1, 2, 3, 4, 5].map(i => ({ id: `${i}`, cook: 0 })), 1)).toThrow();
  });
});

describe('movement', () => {
  it('never lets a cook into a solid tile, even dashing', () => {
    const dirs = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    for (let i = 0; i < 400; i++) {
      const [x, y] = dirs[(i * 5 + (i >> 3)) % 8];
      run(0.25, { x, y, dash: i % 2 === 0 });
      const p = s.players[0];
      expect(tileAt(s, Math.floor(p.x), Math.floor(p.y))!.type).toBe('floor');
    }
  });
  it('is no faster diagonally', () => {
    Object.assign(s.players[0], { x: 2, y: 2 });
    run(0.5, { x: 1, y: 1 });
    expect(Math.hypot(s.players[0].x - 2, s.players[0].y - 2)).toBeCloseTo(RULES.walkSpeed / 2, 1);
  });
  it('waits a second between dashes', () => {
    run(STEP, { dash: true }); run(0.5); run(STEP, { dash: true });
    expect(s.players[0].dashLeft).toBeLessThanOrEqual(0);
    run(0.6); run(STEP, { dash: true });
    expect(s.players[0].dashLeft).toBeGreaterThan(0);
  });
});

describe('food', () => {
  it('goes from crate to board to chopped, keeping progress when interrupted', () => {
    face(1, 0, 0, -1); tap();
    expect(s.players[0].held).toEqual(food('greens', 'raw'));
    face(5, 0, 0, -1); tap();
    run(1.2, { work: true }); run(1);
    expect(tileAt(s, 5, 0)!.item).toEqual(food('greens', 'raw'));
    run(0.9, { work: true });
    expect(tileAt(s, 5, 0)!.item).toEqual(food('greens', 'chopped', 'a'));
  });
  it('grills, then burns, and burnt food only goes in the bin', () => {
    hold(food('mushroom', 'chopped')); face(12, 2, 1, 0); tap();
    run(7.8); expect(tileAt(s, 12, 2)!.item).toEqual(food('mushroom', 'chopped', 'a'));
    run(0.4); expect(tileAt(s, 12, 2)!.item).toEqual(food('mushroom', 'grilled', 'a'));
    run(6); expect(tileAt(s, 12, 2)!.item).toEqual(food('mushroom', 'burnt', 'a'));
    hold({ kind: 'bowl', contents: [], by: [] }); tap();
    expect(s.players[0].held).toEqual({ kind: 'bowl', contents: [], by: [] });
    hold(null); tap();
    face(12, 5, 1, 0); tap();
    expect(s.players[0].held).toBeNull();
  });
  it('will not grill raw mushrooms or tomatoes', () => {
    face(12, 2, 1, 0);
    for (const f of [food('mushroom', 'raw'), food('tomato', 'chopped')]) { hold(f); tap(); expect(s.players[0].held).toEqual(f); }
  });
  it('combines either way round and refuses mixtures that make no dish', () => {
    const t = tileAt(s, 5, 4)!;
    t.item = { kind: 'bowl', contents: [], by: [] };
    face(5, 4, 0, 1);
    hold(food('greens', 'chopped')); tap();
    hold(food('greens', 'chopped')); tap();
    expect(s.players[0].held).not.toBeNull();
    hold(food('mushroom', 'grilled')); tap();
    expect(s.players[0].held).not.toBeNull();
    hold(food('tomato', 'chopped')); tap();
    expect(s.players[0].held).toBeNull();
    expect((t.item as any).contents).toHaveLength(2);
  });
  it('shows no hint for an action that would do nothing', () => {
    hold(food('greens', 'raw')); face(12, 2, 1, 0);
    expect(hints(s, s.players[0]).grab).toBeNull();
    face(5, 0, 0, -1);
    expect(hints(s, s.players[0]).grab).toBe('Put down');
  });
});

describe('orders', () => {
  it('fills the older matching order, pays a tip and returns the bowl dirty after 8 seconds', () => {
    s.orders = [{ id: 1, recipe: 'garden', left: 30, patience: 60 }, { id: 2, recipe: 'garden', left: 60, patience: 60 }];
    s.cleanBowls = 3;
    hold(garden()); face(5, 8, 0, 1); tap();
    expect(s.orders.map(o => o.id)).toEqual([2]);
    expect(s.score).toBe(25);
    run(7.5); expect(s.dirtyBowls).toBe(0);
    run(1); expect(s.dirtyBowls).toBe(1);
    face(0, 4, -1, 0); run(2.8, { work: true }); expect(s.cleanBowls).toBe(3);
    run(0.4, { work: true }); expect([s.cleanBowls, s.dirtyBowls]).toEqual([4, 0]);
  });
  it('refuses a dish nobody ordered without a penalty', () => {
    s.orders = [{ id: 1, recipe: 'skewers', left: 30, patience: 60 }]; s.score = 40;
    hold(garden()); face(5, 8, 0, 1); tap();
    expect(s.score).toBe(40);
    expect(s.players[0].held).not.toBeNull();
  });
  it('takes 10 points for an expired order, never below zero', () => {
    s.orders = [{ id: 1, recipe: 'garden', left: .01, patience: 60 }]; s.score = 4; run(.05);
    expect(s.score).toBe(0);
    expect(s.missed).toBe(1);
  });
  it.each([1, 2, 3, 4])('keeps 3 or 4 waiting for %i cooks, however fast they serve', cooks => {
    s = createGame([0, 1, 2, 3].slice(0, cooks).map(i => ({ id: `${i}`, cook: i })), 3); run(6.1);
    expect(s.phase).toBe('playing');
    let short = 0;
    for (let i = 0; s.phase !== 'over'; i++) {
      if (i % 300 === 299) s.orders.shift();
      step(s, {}, STEP);
      short = s.orders.length < 3 ? short + STEP : 0;
      expect(short).toBeLessThan(RULES.refillSeconds * 3 + 0.1); expect(s.orders.length).toBeLessThanOrEqual(4);
    }
  });
  it('never has more than 4 waiting', () => {
    s = createGame(['a', 'b', 'c', 'd'].map((id, cook) => ({ id, cook })), 3);
    for (let i = 0; i < 60 * 120; i++) { step(s, {}, STEP); expect(s.orders.length).toBeLessThanOrEqual(4); }
  });
  it('awards stars at the thresholds', () => {
    expect([59, 60, 130, 200].map(n => starsFor(n, 1, 'first'))).toEqual([0, 1, 2, 3]);
  });
});

it('two cooks cannot take the same item', () => {
  s = createGame([{ id: 'a', cook: 0 }, { id: 'b', cook: 1 }], 1, 'first', [...FIRST_MENU]); run(6.1);
  tileAt(s, 5, 4)!.item = food('tomato', 'raw');
  Object.assign(s.players[0], { x: 5.5, y: 3.6, fx: 0, fy: 1 });
  Object.assign(s.players[1], { x: 5.5, y: 5.4, fx: 0, fy: -1 });
  expect(targetOf(s, s.players[1])).toBe(tileAt(s, 5, 4));
  step(s, { a: { ...IDLE, grab: true }, b: { ...IDLE, grab: true } }, STEP);
  expect(s.players.filter(p => p.held)).toHaveLength(1);
});

describe('festival night', () => {
  beforeEach(() => { s = createGame([{ id: 'a', cook: 0 }], 7, 'festival', [...FESTIVAL_MENU]); run(RULES.countdownSeconds + STEP); });

  it('boils soup only once two pumpkins are in, and serves it only by bowl', () => {
    face(12, 3, 1, 0);
    hold(food('pumpkin', 'chopped')); tap(); run(10);
    expect(tileAt(s, 12, 3)!.item).toMatchObject({ food: 'soup', prep: 'half' });
    hold(food('pumpkin', 'chopped')); tap(); run(8.2);
    expect(tileAt(s, 12, 3)!.item).toMatchObject({ food: 'soup', prep: 'cooked' });
    tap(); expect(s.players[0].held).toBeNull();
    hold({ kind: 'bowl', contents: [], by: [] }); tap();
    expect((s.players[0].held as any).contents[0].food).toBe('soup');
  });
  it('wraps and steams dumplings, starting from either half', () => {
    const t = tileAt(s, 5, 4)!;
    for (const [on, inHand] of [['wrapper', 'mushroom'], ['mushroom', 'wrapper']] as const) {
      const f = (n: 'wrapper' | 'mushroom') => food(n, n === 'wrapper' ? 'raw' : 'chopped');
      t.item = f(on); hold(f(inHand)); face(5, 4, 0, 1); tap();
      expect(t.item).toMatchObject({ food: 'dumpling', prep: 'raw' });
    }
    tap(); face(12, 4, 1, 0); tap(); run(8.2);
    expect(tileAt(s, 12, 4)!.item).toMatchObject({ food: 'dumpling', prep: 'cooked' });
  });
  it('flares up 10 seconds after burning, and only the extinguisher puts it out', () => {
    const t = tileAt(s, 12, 2)!;
    t.item = food('mushroom', 'chopped'); run(23.8); expect(t.flare).toBe(false);
    run(0.4); expect(t.flare).toBe(true);
    face(12, 2, 1, 0); hold(food('mushroom', 'chopped')); tap(); expect(t.item).toBeNull();
    hold(null); expect(hints(s, s.players[0]).note).toContain('extinguisher');
    run(5, { work: true }); expect(t.flare).toBe(true);
    const home = tileAt(s, 12, 5)!;
    face(12, 5, 1, 0); tap(); expect(s.players[0].held).toEqual({ kind: 'extinguisher' }); expect(home.item).toBeNull();
    face(12, 2, 1, 0); expect(hints(s, s.players[0]).work).toBe('Hold to spray');
    run(1.4, { work: true }); expect(t.flare).toBe(true);
    run(0.2, { work: true }); expect(t.flare).toBe(false);
    // It is never used up, thrown away or served, and can be left on a counter or the floor.
    face(12, 6, 1, 0); tap(); expect(s.players[0].held).toEqual({ kind: 'extinguisher' });
    face(5, 8, 0, 1); tap(); expect(s.players[0].held).toEqual({ kind: 'extinguisher' });
    face(12, 5, 1, 0); tap(); expect(s.players[0].held).toBeNull(); expect(home.item).toEqual({ kind: 'extinguisher' });
  });
  it.each(LEVEL_ORDER)('has one extinguisher within reach on %s', id => {
    s = createGame([{ id: 'a', cook: 0 }], 1, id);
    const at = s.tiles.filter(t => t.item?.kind === 'extinguisher');
    expect(at).toHaveLength(1);
    expect([[0, 1], [0, -1], [1, 0], [-1, 0]].some(([c, r]) => tileAt(s, at[0].col + c, at[0].row + r)?.type === 'floor')).toBe(true);
  });
  it('lets the bot put out a fire and carry on', () => {
    for (const id of LEVEL_ORDER) {
      s = createGame([{ id: 'a', cook: 0 }], 3, id); run(6.1);
      const t = s.tiles.find(q => q.type === 'grill')!; t.flare = true;
      for (let i = 0; i < 25 / STEP && t.flare; i++) step(s, { a: bot(s) }, STEP);
      expect(t.flare, id).toBe(false);
    }
  });
});

describe('lantern', () => {
  const deliver = (by: string[]) => {
    s.orders = [{ id: 9, recipe: 'garden', left: 60, patience: 60 }];
    hold({ kind: 'bowl', by, contents: [food('tomato', 'chopped'), food('greens', 'chopped')] });
    face(5, 8, 0, 1); tap();
  };
  it('charges from every dish when playing alone, and drains when an order expires', () => {
    deliver([]); deliver([]);
    expect(s.charge).toBe(0.5);
    s.orders = [{ id: 1, recipe: 'garden', left: .01, patience: 60 }]; run(.05);
    expect(s.charge).toBe(0.25);
  });
  it('charges only from shared dishes in a team', () => {
    s = createGame([{ id: 'a', cook: 0 }, { id: 'b', cook: 1 }], 1, 'first', [...FIRST_MENU]); run(6.1);
    deliver(['a']); expect(s.charge).toBe(0);
    deliver(['b']); expect(s.charge).toBe(0.25);
  });
  it('lights only when full, then doubles chopping and cooking and stops burning for 10 seconds', () => {
    s.charge = 0.75; run(STEP, { light: true }); expect(s.lit).toBe(0);
    run(STEP); s.charge = 1; run(STEP, { light: true });
    expect([s.charge, s.lit]).toEqual([0, 10]);
    const grill = tileAt(s, 12, 2)!, board = tileAt(s, 5, 0)!;
    grill.item = food('mushroom', 'chopped'); board.item = food('greens', 'raw');
    face(5, 0, 0, -1); run(1.1, { work: true });
    expect(board.item.prep).toBe('chopped');
    run(3.1); expect(grill.item.prep).toBe('grilled');
    run(5.5); expect(grill.progress).toBe(RULES.cookSeconds);
    run(7); expect(grill.item.prep).toBe('burnt');
  });
});

describe('menus', () => {
  const menuOf = (seed: number, id: typeof LEVEL_ORDER[number]) => createGame([{ id: 'a', cook: 0 }], seed, id);
  it.each(LEVEL_ORDER)('%s draws a varied menu that its kitchen can cook', id => {
    const seen = new Set<string>();
    for (let seed = 0; seed < 100; seed++) {
      const g = menuOf(seed, id), crates = new Set(g.tiles.map(t => t.food)), stations = new Set(g.tiles.map(t => t.type));
      expect(g.menu).toHaveLength(LEVELS[id].dishes);
      expect(new Set(g.menu).size).toBe(g.menu.length);
      for (const r of g.menu) {
        expect(RECIPES[r].crates.every(c => crates.has(c))).toBe(true);
        expect(RECIPES[r].uses.every(u => stations.has(u))).toBe(true);
        seen.add(r);
      }
    }
    expect([...seen].sort()).toEqual(possible(id).sort());
  });
  it('never orders the same dish three times running', () => {
    for (let seed = 0; seed < 20; seed++) {
      const g = createGame([1, 2, 3, 4].map(i => ({ id: `${i}`, cook: i - 1 })), seed), list: string[] = [];
      while (g.phase !== 'over') { const n = g.nextOrderId; step(g, {}, STEP); if (g.nextOrderId > n) list.push(g.orders.at(-1)!.recipe); }
      expect(list.length).toBeGreaterThan(8);
      expect(list.some((d, i) => d === list[i + 1] && d === list[i + 2])).toBe(false);
    }
  });
  it.each(LEVEL_ORDER)('%s has every station within reach of the floor, and one connected floor', id => {
    const g = menuOf(1, id), floor = g.tiles.filter(t => t.type === 'floor'), seen = new Set([floor[0]]), queue = [floor[0]];
    const next = (c: number, r: number) => [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([x, y]) => tileAt(g, c + x, r + y)).filter(t => !!t).map(t => t!);
    const around = (c: number, r: number) => next(c, r).filter(t => t.type === 'floor');
    // Water that a moving bridge passes over joins its banks.
    const bridged = (t: Tile) => g.bridges.some(b => {
      const lo = Math.min(b.from, b.to), hi = Math.max(b.from, b.to) + (b.along === 'x' ? b.w : b.h), at = b.along === 'x' ? t.col : t.row;
      return at >= lo && at < hi && (b.along === 'x' ? t.row >= b.y && t.row < b.y + b.h : t.col >= b.x && t.col < b.x + b.w);
    });
    while (queue.length) { const t = queue.pop()!; for (const n of next(t.col, t.row)) if ((n.type === 'floor' || (n.type === 'gap' && bridged(n))) && !seen.has(n)) { seen.add(n); queue.push(n); } }
    expect([...seen].filter(t => t.type === 'floor').length).toBe(floor.length);
    for (const t of g.tiles) if (!['floor', 'counter', 'tree', 'gap'].includes(t.type)) expect(around(t.col, t.row).length, `${t.type} ${t.col},${t.row}`).toBeGreaterThan(0);
  });
});

describe('moving bridges', () => {
  const withBridges = LEVEL_ORDER.filter(id => LEVELS[id].bridges);
  const dry = (p: { x: number; y: number }) => tileAt(s, Math.floor(p.x), Math.floor(p.y))?.type === 'floor' || s.bridges.some(b => isAboard({ ...b, x: b.x - 1e-3, y: b.y - 1e-3, w: b.w + 2e-3, h: b.h + 2e-3 }, p));
  it('are on the 14 stages that used to be too narrow for four cooks', () => {
    expect(withBridges.map(id => LEVEL_ORDER.indexOf(id) + 1)).toEqual([36, 39, 52, 66, 90, 93, 132, 152, 160, 161, 186, 216, 227, 240]);
  });
  it.each(withBridges)('span the water from bank to bank all the way along on %s', id => {
    s = createGame([{ id: 'a', cook: 0 }], 1, id);
    for (const b of s.bridges) for (let at = Math.min(b.from, b.to); at < Math.max(b.from, b.to) + (b.along === 'x' ? b.w : b.h); at++) {
      const across = b.along === 'x' ? b.h : b.w, tile = (k: number) => b.along === 'x' ? tileAt(s, at, b.y + k) : tileAt(s, b.x + k, at);
      for (let k = 0; k < across; k++) expect(tile(k)?.type).toBe('gap');
      for (const k of [-1, across]) expect(tile(k)?.type).toBe('floor');
    }
  });
  it('carry a cook who stands still, and stop at both ends', () => {
    s = createGame([{ id: 'a', cook: 0 }], 1, 'stage39'); run(6.1);
    const b = s.bridges[0], p = s.players[0], ends = new Set<number>();
    Object.assign(p, { x: 6.5, y: b.y + 1.5 });
    const from = p.y;
    for (let i = 0; i < 20 / STEP; i++) { step(s, {}, STEP); expect(p.y - b.y).toBeCloseTo(1.5, 5); expect(p.x).toBe(6.5); if (b.wait > 1.9) ends.add(b.y); }
    expect([...ends].sort()).toEqual([1, 5]); expect(from).toBeLessThan(5);
  });
  it.each(withBridges)('never let four cooks into the water on %s, whatever they press', id => {
    s = createGame([0, 1, 2, 3].map(i => ({ id: `${i}`, cook: i })), 3, id);
    let n = 5; const random = () => (n = (n * 16807) % 2147483647) / 2147483647;
    const inputs: Record<string, Input> = {};
    for (let i = 0; i < 60 / STEP; i++) {
      for (const p of s.players) if (!inputs[p.id] || random() < 0.05) inputs[p.id] = { ...IDLE, x: Math.floor(random() * 3) - 1, y: Math.floor(random() * 3) - 1, dash: random() < 0.4 };
      step(s, inputs, STEP);
      for (const p of s.players) if (!dry(p)) throw new Error(`${p.id} is at ${p.x}, ${p.y} after ${i} steps`);
    }
  });
});

describe('floor', () => {
  const stand = (x: number, y: number, fx = 1, fy = 0) => Object.assign(s.players[0], { x, y, fx, fy });
  it('takes dropped food and bowls, and gives them back', () => {
    stand(3.5, 2.5); hold(food('tomato', 'chopped')); tap();
    expect(s.players[0].held).toBeNull();
    expect(tileAt(s, 4, 2)!.item).toMatchObject({ food: 'tomato' });
    expect(hints(s, s.players[0]).grab).toBe('Pick up');
    tap(); expect(s.players[0].held).toMatchObject({ food: 'tomato', prep: 'chopped' });
  });
  it('never puts two things on one patch', () => {
    stand(3.5, 2.5); hold(food('tomato', 'raw')); tap(); hold(food('greens', 'raw')); tap();
    expect(s.tiles.filter(t => t.type === 'floor' && t.item)).toHaveLength(2);
  });
  it('lets a bowl scoop up food that suits it', () => {
    stand(3.5, 2.5); tileAt(s, 4, 2)!.item = food('greens', 'chopped');
    hold({ kind: 'bowl', contents: [], by: [] }); tap();
    expect((s.players[0].held as any).contents).toHaveLength(1);
  });
  it('does not drop anything when facing a station that refuses it', () => {
    face(12, 2, 1, 0); hold(food('tomato', 'raw')); tap();
    expect(s.players[0].held).not.toBeNull();
  });
  it('does not block walking', () => {
    tileAt(s, 4, 1)!.item = food('tomato', 'raw'); stand(3.5, 1.5); run(1, { x: 1 });
    expect(s.players[0].x).toBeGreaterThan(6);
  });
});

describe('new cooking', () => {
  beforeEach(() => { s = createGame([{ id: 'a', cook: 0 }], 7, 'festival', ['tomatosoup', 'noodles', 'corn', 'egg']); run(6.1); });
  it('makes soup only from two of the same, and gives back a lone half', () => {
    face(12, 3, 1, 0); hold(food('tomato', 'chopped')); tap();
    hold(food('mushroom', 'chopped')); tap(); expect(s.players[0].held).toMatchObject({ food: 'mushroom' });
    hold(null); tap(); expect(s.players[0].held).toMatchObject({ food: 'tomato', prep: 'chopped' });
    tap(); hold(food('tomato', 'chopped')); tap(); run(8.2);
    expect(tileAt(s, 12, 3)!.item).toMatchObject({ food: 'tomatosoup', prep: 'cooked' });
  });
  it.each([['corn', 2, 'grilled'], ['noodles', 3, 'cooked'], ['egg', 4, 'cooked']] as const)('cooks %s straight from the crate', (f, row, prep) => {
    hold(food(f, 'raw')); face(12, row, 1, 0); tap(); run(8.2);
    expect(tileAt(s, 12, row)!.item).toMatchObject({ food: f, prep });
  });
});

it('rain stops uncovered cooking until the awning is cranked out', () => {
  s = createGame([{ id: 'a', cook: 0 }], 7, 'rain', ['corn', 'skewers', 'garden', 'egg']); run(6.1);
  run(RULES.firstRain);
  expect(s.rainLeft).toBeGreaterThan(0);
  const grill = s.tiles.find(t => t.type === 'grill')!, crank = s.tiles.find(t => t.type === 'crank')!;
  grill.item = food('corn', 'raw'); run(2); expect(grill.progress).toBe(0);
  face(crank.col, crank.row, 1, 0); run(1.6, { work: true });
  expect(s.awning).toBe(true);
  run(2); expect(grill.progress).toBeGreaterThan(1.9);
  run(RULES.rainSeconds); expect([s.awning, s.rainLeft]).toEqual([false, 0]);
});

it('the basket carries food across the gap', () => {
  s = createGame([{ id: 'a', cook: 0 }], 7, 'balcony', ['corn', 'skewers', 'garden', 'egg']); run(6.1);
  const [left, right] = s.tiles.filter(t => t.type === 'basket');
  face(left.col, left.row, 1, 0); hold(food('corn', 'raw')); tap();
  expect(left.item).not.toBeNull();
  run(1.1, { work: true });
  expect([left.item, right.item]).toEqual([null, food('corn', 'raw')]);
});

it.each(LEVEL_ORDER)('a bot can win %s alone using only the buttons', level => {
  // The later stages were each played 12 times when they were made, so a few rounds are enough here.
  const scores = (level.startsWith('stage') ? [1, 2] : [1, 2, 3, 4, 5, 6, 7, 8]).map(seed => {
    s = createGame([{ id: 'a', cook: 0 }], seed, level);
    while (s.phase !== 'over') step(s, { a: bot(s) }, STEP);
    return s.score;
  });
  for (const score of scores) expect(starsFor(score, 1, level)).toBeGreaterThanOrEqual(1);
});

describe('dishes', () => {
  const all = Object.values(RECIPES);
  it('come in 10 sets of 12, one for every 25 stages', () => {
    expect(DISH_SETS.map((_, i) => all.filter(r => r.set === i).length)).toEqual(Array(10).fill(12));
    expect(new Set(all.map(r => r.name)).size).toBe(120);
    expect(new Set(all.map(r => [...r.needs].sort().join())).size).toBe(120);
    LEVEL_ORDER.forEach((id, i) => { for (const r of possible(id)) expect(RECIPES[r].set, id).toBe(Math.floor(i / 25)); });
  });
  it.each(all.map(r => [r.name, r] as const))('%s lists exactly the crates and stations it takes', (_, r) => {
    const crates = new Set<string>(), uses = new Set<string>();
    const make = (food: Food['food'], prep: string) => {
      const wrap = WRAPS.find(w => w.makes === food), { heat, chop } = FOODS[food];
      if (prep === 'chopped') { expect(chop, food).toBe(true); uses.add('board'); make(food, 'raw'); }
      else if (prep === 'raw' && wrap) { make(wrap.shell, 'raw'); make(wrap.filling, 'chopped'); }
      else if (prep === 'raw') crates.add(food);
      else if (food.includes('soup')) { uses.add('stove'); make(soupFrom(food), 'chopped'); }
      else { expect(prep).toBe(heat!.on === 'grill' ? 'grilled' : 'cooked'); uses.add(heat!.on); make(food, heat!.from); }
    };
    for (const n of r.needs) { const [food, prep] = n.split(':'); make(food as Food['food'], prep); }
    expect([...crates].sort()).toEqual([...r.crates].sort()); expect([...uses].sort()).toEqual([...r.uses].sort());
  });
  it.each(all.map(r => [r.name, r.id] as const))('%s can be cooked and served with only the buttons', (_, id) => {
    s = createGame([{ id: 'a', cook: 0 }], 1, 'festival', [id]);
    for (let i = 0; i < 100 / STEP && !s.served; i++) step(s, { a: bot(s) }, STEP);
    expect(s.served).toBe(1);
  });
});

describe('later stages', () => {
  it('has 250, all with their own name', () => { expect(LEVEL_ORDER).toHaveLength(250); expect(new Set(LEVEL_ORDER.map(id => LEVELS[id].name)).size).toBe(250); });
  it('slows walking through a puddle, but not dashing', () => {
    s = createGame([{ id: 'a', cook: 0 }], 1, 'puddle'); run(6.1);
    const move = (y: number, input: Partial<Input>) => { Object.assign(s.players[0], { x: 5, y, dashWait: 0, prevDash: false }); run(0.1, { x: 1, ...input }); return s.players[0].x - 5; };
    expect(move(3.5, {}) / move(1.5, {})).toBeCloseTo(RULES.puddleSpeed, 1);
    expect(move(3.5, { dash: true })).toBeCloseTo(move(1.5, { dash: true }), 2);
  });
  it('brings orders faster on rush stages and starts with fewer bowls where it says so', () => {
    const after = (id: 'first' | 'rush', seconds: number) => { s = createGame([{ id: 'a', cook: 0 }], 1, id); run(6 + seconds); return s.orders; };
    const wait = ORDER_GAP[0] * LEVELS.rush.pace! + 2;
    expect([after('first', wait).length, after('rush', wait).length]).toEqual([3, 4]);
    expect(after('rush', 1)[0].patience).toBeLessThan(after('first', 1)[0].patience);
    expect(createGame([{ id: 'a', cook: 0 }], 1, 'crockery').cleanBowls).toBe(2);
  });
});
