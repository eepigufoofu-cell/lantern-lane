import { beforeEach, describe, expect, it } from 'vitest';
import { aimOf, createGame, IDLE, setAway, step, tileAt } from '../src/engine/game';
import { LEVEL_ORDER } from '../src/engine/levels';
import { STEP } from '../src/engine/rules';
import type { Food, FoodName, Input, Prep, State } from '../src/engine/types';
import { packState, unpackState } from '../src/net/protocol';

let s: State;
const food = (name: FoodName = 'tomato', prep: Prep = 'raw'): Food => ({ kind: 'food', food: name, prep, by: [] });
const run = (seconds: number, inputs: Record<string, Partial<Input>> = {}) => {
  const seen: string[] = [];
  for (let i = 0; i < seconds / STEP; i++) { step(s, Object.fromEntries(Object.entries(inputs).map(([k, v]) => [k, { ...IDLE, ...v }])), STEP); seen.push(...s.events.map(e => e.type)); }
  return seen;
};
/** Holds the button for `hold` seconds, lets go, and waits for `after`. */
const toss = (hold = 1, after = 0.8) => [...run(hold, { a: { work: true } }), ...run(after)];
const stand = (i: number, x: number, y: number, fx = 0, fy = 1) => Object.assign(s.players[i], { x, y, fx, fy });
/** Every piece of food anywhere, to show that none is lost or doubled. */
const count = () => s.tiles.filter(t => t.item?.kind === 'food').length + s.flying.length + s.players.filter(p => p.held?.kind === 'food').length;

/** The first stage: floor from column 1 to 11 and row 1 to 7, crates and boards on top, grills at (12,2) and (12,3), island at (5 to 7,4). */
beforeEach(() => {
  s = createGame([{ id: 'a', cook: 0 }, { id: 'b', cook: 1 }], 7, 'first', ['garden', 'skewers', 'corn']);
  run(6.1);
  stand(0, 1.5, 2.5, 1, 0); stand(1, 1.5, 6.5);
});

describe('throwing', () => {
  it('goes 2 tiles for a tap and further the longer the button is held, up to 5, where the marker says', () => {
    const cols = [0.05, 0.4, 0.7, 1, 3].map(hold => {
      s.players[0].held = food();
      expect(run(hold, { a: { work: true } })).not.toContain('throw');
      const aim = aimOf(s, s.players[0])!;
      expect(run(0.7)).toContain('throw'); expect(s.players[0].held).toBeNull(); expect(s.flying).toHaveLength(0);
      expect(aim.item, `${hold}`).toMatchObject({ food: 'tomato' }); aim.item = null;
      return aim.col;
    });
    expect(cols).toEqual([3, 4, 5, 6, 6]);
  });
  it('waits for a fresh press, and picking up or putting down cancels it', () => {
    s.players[0].prevWork = true; s.players[0].held = food();
    expect(toss()).not.toContain('throw');
    run(0.4, { a: { work: true } }); expect(s.players[0].aim).toBeGreaterThan(2);
    run(0.1, { a: { work: true, grab: true } }); expect(s.players[0].held).toBeNull();
    expect(run(0.5)).not.toContain('throw'); expect(count()).toBe(1);
  });
  it('is caught by a teammate with empty hands or a bowl that needs it', () => {
    s.players[0].held = food(); stand(1, 4.5, 2.5);
    expect(toss()).toContain('caught');
    expect(s.players[1].held).toMatchObject({ food: 'tomato' });
    s.players[1].held = { kind: 'bowl', contents: [], by: [] }; s.players[0].held = food('tomato', 'chopped');
    toss();
    expect(s.players[1].held).toMatchObject({ kind: 'bowl', contents: [{ food: 'tomato', prep: 'chopped' }] });
  });
  it('flies past a teammate who is away, busy or has full hands', () => {
    for (const how of ['away', 'full'] as const) {
      stand(1, 4.5, 2.5); s.players[0].held = food(); s.players[1].held = how === 'full' ? food('greens') : null; s.players[1].away = how === 'away';
      expect(toss()).not.toContain('caught'); expect(count()).toBe(how === 'full' ? 3 : 1);
    }
  });
  it('goes onto a grill that can cook it, and stays off one that cannot', () => {
    const grill = tileAt(s, 12, 2)!; expect(grill.type).toBe('grill');
    stand(0, 9.5, 2.5, 1, 0); s.players[0].held = food('corn');
    toss(1, 0.4); expect(grill.item).toMatchObject({ food: 'corn' }); expect(grill.progress).toBeGreaterThan(0);
    grill.item = null; s.players[0].held = food('tomato');
    toss(); expect(grill.item).toBeNull(); expect(count()).toBe(1);
  });
  it('lands on an empty chopping board, ready to chop', () => {
    const board = s.tiles.find(t => t.type === 'board')!;
    stand(0, board.col + 0.5, 3.5, 0, -1); s.players[0].held = food();
    toss(); expect(board.item).toMatchObject({ food: 'tomato' });
  });
  it('never throws bowls or the extinguisher', () => {
    for (const held of [{ kind: 'bowl', contents: [], by: [] }, { kind: 'extinguisher' }] as const) {
      s.players[0].held = structuredClone(held) as State['players'][0]['held']; 
      expect(toss()).not.toContain('throw'); expect(s.players[0].held).toEqual(held);
    }
  });
  it('still lands if the thrower drops out, and travels between browsers', () => {
    s.players[0].held = food(); toss(1, 0.1); expect(s.flying).toHaveLength(1);
    expect(unpackState(packState(s)).flying).toEqual(s.flying);
    setAway(s, 'a', true); run(1); expect(s.flying).toHaveLength(0); expect(count()).toBe(1);
  });
});

it('never loses food or puts it out of reach, whatever the stage and direction', () => {
  for (const id of LEVEL_ORDER) {
    s = createGame([{ id: 'a', cook: 0 }], 3, id); run(6.1);
    s.rainIn = -1;
    const floors = s.tiles.filter(t => t.type === 'floor');
    for (let n = 0; n < 24; n++) {
      const from = floors[(n * 7) % floors.length], turn = (n % 8) * Math.PI / 4;
      stand(0, from.col + 0.5, from.row + 0.5, Math.cos(turn), Math.sin(turn));
      const thrown = food('lemon', 'burnt'); s.players[0].held = thrown;
      for (let i = 0; i <= (n % 3) * 30; i++) step(s, { a: { ...IDLE, work: true } }, STEP);
      const aim = aimOf(s, s.players[0])!;
      step(s, {}, STEP);
      for (let i = 0; i < 60 && s.flying.length; i++) step(s, {}, STEP);
      step(s, {}, STEP);
      expect(s.flying, id).toHaveLength(0);
      if (aim.type === 'bin') continue;
      const at = s.tiles.find(t => t.item === thrown)!;
      expect([at.type, at.col, at.row], id).toEqual([aim.type, aim.col, aim.row]);
      expect(['floor', 'counter'], id).toContain(at.type);
      at.item = null;
    }
  }
});

it('picks up a bowl dropped right in front of the serving window', () => {
  const w = s.tiles.find(t => t.type === 'window')!, floor = tileAt(s, w.col, w.row - 1)!;
  floor.item = { kind: 'bowl', contents: [], by: [] };
  stand(0, w.col + 0.5, w.row - 0.35, 0, 1);
  run(0.1, { a: { grab: true } });
  expect(s.players[0].held).toMatchObject({ kind: 'bowl' }); expect(floor.item).toBeNull();
});
