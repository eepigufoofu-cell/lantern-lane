import { beforeEach, describe, expect, it } from 'vitest';
import { tileAt } from '../src/engine/game';
import { packState, unpackState, type ToClient } from '../src/net/protocol';
import { Room, SEAT_KEPT_MS, type Connection } from '../src/net/room';

class Fake implements Connection {
  got: ToClient[] = []; open = true;
  send(t: string) { this.got.push(JSON.parse(t)); }
  close() { this.open = false; }
  last<T extends ToClient['t']>(t: T) { return this.got.findLast(m => m.t === t) as Extract<ToClient, { t: T }> | undefined; }
}
let room: Room, now: number;
const say = (c: Fake, m: object) => room.receive(c, JSON.stringify(m), now);
const join = (extra: object = {}) => { const c = new Fake(); say(c, { t: 'hello', create: true, cook: 0, ...extra }); return c; };
const pass = (ms: number) => { for (const end = now + ms; now < end;) { now += 1000 / 60; room.tick(now); } };

beforeEach(() => { let n = 0; room = new Room(() => 0.5, () => `token${n++}`); now = 1000; });

describe('joining', () => {
  it('seats 4 with different cooks and turns a fifth away', () => {
    const all = [join(), join(), join(), join()];
    expect(new Set(all[0].last('room')!.members.map(m => m.cook)).size).toBe(4);
    const fifth = join();
    expect(fifth.last('sorry')!.why).toBe('full');
    expect(fifth.open).toBe(false);
  });
  it('says so when a link points to a room that has closed', () => {
    expect(join({ create: false }).last('sorry')!.why).toBe('missing');
  });
  it('lets only the host choose the night and start', () => {
    const a = join(), b = join();
    say(b, { t: 'level', level: 'festival' }); say(b, { t: 'start' });
    expect([room.level, room.playing]).toEqual(['first', false]);
    say(a, { t: 'level', level: 'festival' }); say(a, { t: 'start' });
    expect([room.level, room.playing]).toEqual(['festival', true]);
    expect(b.last('snap')!.s.players).toHaveLength(2);
  });
  it('stops the whole kitchen while paused, and lets any player carry on', () => {
    const a = join(), b = join(); say(a, { t: 'start' }); pass(10_000);
    const c = join(); say(c, { t: 'pause', on: true }); expect(room.paused).toBe('');
    say(b, { t: 'pause', on: true });
    expect(a.last('room')!.paused).toBe('p2');
    const { timeLeft, orders } = structuredClone(room.state!);
    pass(30_000);
    expect(room.state!.timeLeft).toBe(timeLeft); expect(room.state!.orders).toEqual(orders);
    say(a, { t: 'pause', on: false }); expect(b.last('room')!.paused).toBe(''); pass(1000);
    expect(room.state!.timeLeft).toBeCloseTo(timeLeft - 1, 1);
    say(b, { t: 'pause', on: true }); room.leave(a, now); room.leave(b, now);
    expect(room.paused).toBe('');
  });
  it('takes everyone to the next stage after a round', () => {
    const a = join(), b = join(); say(a, { t: 'start' }); pass(7000);
    room.state!.timeLeft = 0.1; pass(500);
    expect([room.state!.phase, room.playing]).toEqual(['over', false]);
    say(a, { t: 'level', level: 'festival' }); say(a, { t: 'start' }); pass(100);
    const s = unpackState(b.last('snap')!.s);
    expect([s.level, s.phase, s.players.length, s.menu.length]).toEqual(['festival', 'countdown', 2, 4]);
  });
  it('keeps a newcomer waiting until the next round', () => {
    const a = join(); say(a, { t: 'start' }); pass(500);
    const b = join();
    expect(room.state!.players).toHaveLength(1);
    expect(b.last('room')!.members.map(m => m.playing)).toEqual([true, false]);
  });
  it('ignores rubbish', () => {
    const a = join();
    for (const text of ['', '{', 'null', '[]', '{"t":"level","level":"toString"}', '{"t":"cook","cook":9}', '{"t":"in","seq":1,"list":[[1e9,0,0]]}', 'x'.repeat(5000)]) room.receive(a, text, now);
    expect(room.level).toBe('first');
    say(a, { t: 'start' }); say(a, { t: 'in', seq: 1, list: [[1e9, 0, 0], [null, 0, 0]] });
    expect(room.seats[0].queue).toHaveLength(0);
  });
});

describe('playing', () => {
  it('uses inputs once each, in order, and reports how far it got', () => {
    const a = join(); say(a, { t: 'start' }); pass(6100);
    const x = room.state!.players[0].x;
    say(a, { t: 'in', seq: 1, list: [[1, 0, 0], [1, 0, 0], [1, 0, 0]] });
    say(a, { t: 'in', seq: 1, list: [[1, 0, 0], [1, 0, 0], [1, 0, 0]] });
    pass(200);
    expect(room.state!.players[0].x - x).toBeCloseTo(3 * 4.2 / 60, 5);
    expect(a.last('snap')!.acks.p1).toBe(3);
  });
  it('sends about 20 small updates a second', () => {
    const a = join(); join(); join(); join(); say(a, { t: 'start' }); a.got = []; pass(1000);
    const snaps = a.got.filter(m => m.t === 'snap');
    expect(snaps.length).toBeGreaterThanOrEqual(18);
    expect(snaps.length).toBeLessThanOrEqual(22);
    expect(JSON.stringify(snaps[0]).length).toBeLessThan(2500);
  });
  it('packs and unpacks a kitchen without loss', () => {
    const a = join(); say(a, { t: 'start' }); pass(8000);
    const s = room.state!; s.events = [];
    tileAt(s, 12, 2)!.flare = true;
    expect(unpackState(JSON.parse(JSON.stringify(packState(s))))).toEqual(JSON.parse(JSON.stringify(s)));
  });
});

describe('leaving', () => {
  it('puts down what the player held, hands over the host and keeps the place for a minute', () => {
    const a = join(), b = join(); say(a, { t: 'start' }); pass(6100);
    room.state!.players[0].held = { kind: 'food', food: 'tomato', prep: 'chopped', by: [] };
    room.leave(a, now);
    expect(room.state!.tiles.filter(t => t.item?.kind === 'food')).toHaveLength(1);
    expect(room.state!.players[0]).toMatchObject({ held: null, away: true });
    expect(room.host).toBe('p2');
    pass(SEAT_KEPT_MS - 2000);
    const back = join({ create: false, token: a.last('welcome')!.token });
    expect(back.last('welcome')!.you).toBe('p1');
    expect(back.last('snap')).toBeDefined();
    expect(room.state!.players[0].away).toBe(false);
    room.leave(b, now); pass(SEAT_KEPT_MS + 100);
    expect(room.seats.map(s => s.id)).toEqual(['p1']);
  });
  it('gives a second tab its own seat but lets a reloaded tab replace its dead connection', () => {
    const a = join(), token = a.last('welcome')!.token;
    expect(join({ token }).last('welcome')!.you).toBe('p2');
    expect(join({ token, mine: true }).last('welcome')!.you).toBe('p1');
    expect(a.last('sorry')!.why).toBe('replaced');
  });
});
