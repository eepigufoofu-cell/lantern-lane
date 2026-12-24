import { hints, targetOf, tileAt } from '../src/engine/game';
import { canAdd, recipeOf, RECIPES, FOODS, soupFrom, WRAPS } from '../src/engine/rules';
import type { Food, FoodName, Input, State, Tile } from '../src/engine/types';

/**
 * A simple solo cook that plays only through the buttons, as a person would.
 * `slack` is how far off the middle of a tile it may stop, for slow browsers.
 */
export function bot(s: State, slack = 0.08, id = s.players[0].id): Input {
  const p = s.players.find(q => q.id === id)!;
  const out: Input = { x: 0, y: 0, grab: false, work: false, dash: false, light: s.charge >= 1 && !p.prevLight };
  if (s.phase !== 'playing') return out;

  const all = (f: (t: Tile) => boolean) => s.tiles.filter(f);
  const near = (ts: Tile[]) => ts.sort((a, b) => Math.hypot(a.col + .5 - p.x, a.row + .5 - p.y) - Math.hypot(b.col + .5 - p.x, b.row + .5 - p.y))[0] as Tile | undefined;
  const go = (t: Tile | undefined, button: 'grab' | 'work' = 'grab') => {
    if (!t) return out;
    // Something on the floor is within reach when the game itself offers it.
    const reach = t.type === 'floor' ? hints(s, p).target : targetOf(s, p);
    if (reach === t) {
      if (button === 'work') out.work = true; else out.grab = !p.prevGrab;
      return out;
    }
    const stand = t.type === 'floor' ? [t] : [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([c, r]) => tileAt(s, t.col + c, t.row + r)).filter(q => q?.type === 'floor') as Tile[];
    const next = path(s, Math.floor(p.x), Math.floor(p.y), stand);
    const [tx, ty] = next ? [next.col + .5, next.row + .5] : [t.col + .5, t.row + .5];
    out.x = Math.abs(tx - p.x) > slack ? Math.sign(tx - p.x) : 0;
    out.y = Math.abs(ty - p.y) > slack ? Math.sign(ty - p.y) : 0;
    if (next && !out.x && !out.y) { out.x = Math.sign(t.col + .5 - p.x) * +(t.row === next.row); out.y = Math.sign(t.row + .5 - p.y) * +(t.col === next.col); }
    return out;
  };
  const foodOn = (t: Tile): Food | null => t.item?.kind === 'food' ? t.item : null;
  const k = (f: Food) => `${f.food}:${f.prep}`;
  const at = (...keys: string[]) => near(all(t => { const f = foodOn(t); return !!f && keys.includes(k(f)); }));
  const empty = (type: Tile['type']) => near(all(t => t.type === type && !t.item && !t.flare));
  const reachable = (t: Tile) => [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([c, r]) => tileAt(s, t.col + c, t.row + r)?.type === 'floor');
  const counter = () => near(all(t => t.type === 'counter' && !t.item && reachable(t)));
  const crate = (f: FoodName) => near(all(t => t.food === f));
  const bin = () => near(all(t => t.type === 'bin'));
  const sink = () => s.dirtyBowls ? go(near(all(t => t.type === 'sink')), 'work') : out;

  const order = s.orders[0], needs = order ? [...RECIPES[order.recipe].needs] : [];
  // Cold things first, because hot ones burn while waiting for them.
  needs.sort((a, b) => +b.includes(':chopped') - +a.includes(':chopped'));
  const boiling = needs.find(n => n.includes('soup'))?.split(':')[0];
  const h = p.held;
  /** The station where something this order needs is cooking now. */
  const cooking = (need: string) => near(all(t => { const f = foodOn(t); return ['grill', 'stove', 'steamer'].includes(t.type) && !!f && `${f.food}:` === need.slice(0, f.food.length + 1) && f.prep !== 'burnt' && f.prep !== 'half'; }));

  const fire = near(all(t => t.flare));
  if (h?.kind === 'extinguisher') return fire ? go(fire, 'work') : go(counter());
  if (h?.kind === 'bowl') {
    const r = recipeOf(h);
    if (r && s.orders.some(o => o.recipe === r)) return go(near(all(t => t.type === 'window')));
    const more = near(all(t => { const f = foodOn(t); return !!f && needs.includes(k(f)) && canAdd(h, f, s.menu); }));
    if (more) return go(more);
    // Wait beside the last things to cook with the bowl in hand, so that they don't burn.
    const left = needs.filter(n => !h.contents.some(f => k(f) === n)), last = left[0] && cooking(left[0]);
    if (last && left.every(cooking)) { go(last); out.grab = false; return out; }
    return go(h.contents.length && order && !h.contents.every(f => needs.includes(k(f))) ? bin() : counter());
  }
  if (h) {
    if (needs.includes(k(h))) return go(near(all(t => t.item?.kind === 'bowl' && canAdd(t.item, h, s.menu))) ?? counter());
    const { heat } = FOODS[h.food], wrap = WRAPS.find(w => w.shell === h.food);
    if (heat && h.prep === heat.from && (h.prep === 'raw' || needs.includes(cooked(h.food)))) return go(empty(heat.on) ?? counter());
    if (wrap) return go(at(`${wrap.filling}:chopped`) ?? counter());
    if (h.prep === 'raw') return go(empty('board') ?? counter());
    if (h.prep === 'chopped' && boiling && FOODS[h.food].soup === boiling) return go(at(`${boiling}:half`) ?? empty('stove') ?? counter());
    return go(bin());
  }

  if (s.rainIn >= 0 && !s.awning && (s.rainLeft > 4 || (s.rainLeft === 0 && s.rainIn < 2))) return go(near(all(t => t.type === 'crank')), 'work');
  if (fire) return go(near(all(t => t.item?.kind === 'extinguisher')));
  const burnt = near(all(t => foodOn(t)?.prep === 'burnt'));
  if (burnt) return go(burnt);
  const uncut = near(all(t => t.type === 'board' && foodOn(t)?.prep === 'raw' && !!FOODS[foodOn(t)!.food].chop));
  if (uncut) return go(uncut, 'work');
  if (!order) return sink();
  if (!s.cleanBowls && s.dirtyBowls && !all(t => t.item?.kind === 'bowl').length) return sink();

  // Finished food burns if it is left on the heat, so fetch a bowl for it first.
  const hot = near(all(t => { const f = foodOn(t); return ['grill', 'stove', 'steamer'].includes(t.type) && !!f && needs.includes(k(f)); }));
  if (hot) {
    const bowl = near(all(t => t.item?.kind === 'bowl' && canAdd(t.item, foodOn(hot)!, s.menu)));
    if (bowl) return go(bowl);
    if (s.cleanBowls) return go(near(all(t => t.type === 'rack')));
  }
  const inBowl = s.tiles.flatMap(t => t.item?.kind === 'bowl' ? t.item.contents.map(k) : []);
  /** Clears a station of something that is no use to this order. */
  const clear = (type: Tile['type']) => near(all(t => { const f = foodOn(t); return t.type === type && !!f && !needs.includes(k(f)) && f.prep !== 'raw' && !(FOODS[f.food].heat?.on === type && FOODS[f.food].heat!.from === f.prep) && (type !== 'stove' || f.prep === 'half') && !(boiling && f.food === boiling); }));
  let wait = false;
  for (const need of needs) {
    if (inBowl.includes(need) || at(need)) continue;
    const [food, prep] = need.split(':') as [FoodName, string];
    // With every board holding something this order needs, start filling the bowl to free one.
    if (prep === 'chopped' && !at(`${food}:raw`) && !empty('board') && !clear('board')) return go(near(all(t => t.item?.kind === 'bowl')) ?? near(all(t => t.type === 'rack')));
    if (prep === 'chopped') return go(at(`${food}:raw`) ?? (empty('board') ? crate(food) : clear('board')));
    const type = food.includes('soup') ? 'stove' : FOODS[food].heat!.on;
    if (all(t => t.type === type && (foodOn(t)?.food === food && foodOn(t)?.prep !== 'half')).length) { wait = true; continue; }
    if (!empty(type) && !at(`${food}:half`)) { const c = clear(type); if (c) return go(c); wait = true; continue; }
    if (food.includes('soup')) {
      const from = soupFrom(food);
      return go(at(`${from}:chopped`, `${from}:raw`) ?? (empty('board') ? crate(from) : clear('board')));
    }
    const wrap = WRAPS.find(w => w.makes === food);
    const chopped = (f: FoodName) => at(`${f}:chopped`, `${f}:raw`) ?? (empty('board') ? crate(f) : clear('board'));
    if (wrap) return go(at(`${food}:raw`) ?? (at(`${wrap.filling}:chopped`) ? at(`${wrap.shell}:raw`) ?? crate(wrap.shell) : chopped(wrap.filling)));
    if (FOODS[food].chop) return go(chopped(food));
    return go(at(`${food}:raw`) ?? crate(food));
  }
  // Fetch the bowl while the last things cook.
  if (wait && (s.dirtyBowls || !needs.every(n => inBowl.includes(n) || at(n) || cooking(n)))) return sink();
  return go(near(all(t => t.item?.kind === 'bowl')) ?? near(all(t => t.type === 'rack')));
}

const cooked = (f: FoodName) => `${f}:${FOODS[f].heat?.on === 'grill' ? 'grilled' : 'cooked'}`;
function path(s: State, col: number, row: number, goals: Tile[]): Tile | null {
  const start = tileAt(s, col, row)!;
  if (goals.includes(start)) return start;
  const from = new Map<Tile, Tile | null>([[start, null]]);
  const queue = [start];
  while (queue.length) {
    let t = queue.shift()!;
    if (goals.includes(t)) {
      while (from.get(t) !== start) t = from.get(t)!;
      return t;
    }
    for (const [c, r] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const n = tileAt(s, t.col + c, t.row + r);
      if (n && (n.type === 'floor' || s.bridges.some(b => n.col + .5 >= b.x && n.col + .5 <= b.x + b.w && n.row + .5 >= b.y && n.row + .5 <= b.y + b.h)) && !from.has(n)) { from.set(n, t); queue.push(n); }
    }
  }
  return null;
}
