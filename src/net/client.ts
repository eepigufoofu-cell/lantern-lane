import { isAboard, movePlayer, slideBridges } from '../engine/game';
import { RULES, STEP } from '../engine/rules';
import type { Bridge, GameEvent, Input, LevelId, State } from '../engine/types';
import { packInput, unpackState, type Member, type PackedInput, type ToClient, type ToServer } from './protocol';

export interface RoomInfo { host: string; level: LevelId; members: Member[]; round: number; playing: boolean; paused: string }
export interface Handlers {
  room(info: RoomInfo): void;
  roundStarted(s: State): void;
  events(list: GameEvent[]): void;
  connection(on: boolean): void;
  closed(why: 'full' | 'missing' | 'replaced'): void;
}

/** Other cooks are shown this far in the past, so there is always a newer position to move towards. */
const DELAY_MS = 110;
const BATCH = 3;

const memory = (s: () => Storage) => ({
  get: (k: string) => { try { return s().getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { s().setItem(k, v); } catch { /* private mode */ } },
});
const tab = memory(() => sessionStorage), browser = memory(() => localStorage);

export class Online {
  me = '';
  info: RoomInfo | null = null;
  private ws!: WebSocket;
  /** `bridges` keeps what the server said, because the ones in `s` run ahead with this player's own cook. */
  private snaps: { at: number; s: State; bridges: Bridge[] }[] = [];
  private round = 0;
  private seq = 0;
  private pending: { seq: number; input: Input }[] = [];
  private batch: PackedInput[] = [];
  /** Own cook as shown: ahead of the server by the inputs still travelling. */
  private mine: { x: number; y: number } | null = null;
  private slip = { x: 0, y: 0 };
  private done = false;
  private tries = 0;

  constructor(readonly code: string, private create: boolean, private cook: number, private on: Handlers) { this.connect(); }

  private connect() {
    this.ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws/${this.code}`);
    this.ws.onopen = () => {
      this.tries = 0;
      const key = `lantern-lane:seat-${this.code}`, own = tab.get(key);
      this.send({ t: 'hello', create: this.create, cook: this.cook, token: own ?? browser.get(key) ?? undefined, mine: !!own });
    };
    this.ws.onmessage = e => this.receive(JSON.parse(e.data));
    this.ws.onclose = () => {
      if (this.done) return;
      this.on.connection(false);
      setTimeout(() => { if (!this.done) this.connect(); }, Math.min(5000, 400 * 2 ** this.tries++));
    };
  }

  private receive(m: ToClient) {
    if (m.t === 'sorry') { this.done = true; this.on.closed(m.why); return; }
    if (m.t === 'welcome') {
      this.me = m.you;
      this.create = false;
      const key = `lantern-lane:seat-${this.code}`;
      tab.set(key, m.token); browser.set(key, m.token);
      this.seq = 0; this.pending = []; this.batch = []; this.mine = null;
      this.on.connection(true);
      return;
    }
    if (m.t === 'room') { this.info = m; this.on.room(m); return; }

    const s = unpackState(m.s);
    if (m.round !== this.round) {
      this.round = m.round;
      this.snaps = []; this.mine = null; this.slip = { x: 0, y: 0 };
      this.on.roundStarted(s);
    }
    this.snaps.push({ at: performance.now(), s, bridges: structuredClone(s.bridges) });
    if (this.snaps.length > 12) this.snaps.shift();

    // Start from what the server knows, then replay the inputs it has not used yet.
    const ack = m.acks[this.me] ?? 0;
    this.pending = this.pending.filter(p => p.seq > ack);
    const p = s.players.find(q => q.id === this.me);
    if (p) {
      if (s.phase === 'playing') for (const { input } of this.pending) { slideBridges(s, [p], STEP); movePlayer(s, p, input, STEP); }
      if (this.mine) {
        this.slip.x += this.mine.x - p.x; this.slip.y += this.mine.y - p.y;
        // A large jump is a real correction, such as rejoining, and should not glide.
        if (Math.hypot(this.slip.x, this.slip.y) > 1.5) this.slip = { x: 0, y: 0 };
      }
      this.mine = p;
    }
    s.events = [];
    if (m.events.length) this.on.events(m.events);
  }

  /** One engine step of this player's buttons. */
  input(input: Input) {
    if (this.ws.readyState !== WebSocket.OPEN || !this.info?.playing || this.info.paused || !this.snaps.length) return;
    const s = this.snaps[this.snaps.length - 1].s;
    const p = s.players.find(q => q.id === this.me);
    if (!p) return;
    // Predict with exactly the rounded numbers the server will use.
    const packed = packInput(input), sent = { ...input, x: packed[0], y: packed[1] };
    this.seq++;
    this.pending.push({ seq: this.seq, input: sent });
    if (s.phase === 'playing') { slideBridges(s, [p], STEP); movePlayer(s, p, sent, STEP); s.events = []; }
    this.batch.push(packed);
    if (this.batch.length >= BATCH) {
      this.send({ t: 'in', seq: this.seq - this.batch.length + 1, list: this.batch });
      this.batch = [];
    }
  }

  /** The kitchen to draw now. */
  view(dt: number): State | null {
    const newest = this.snaps[this.snaps.length - 1];
    if (!newest) return null;
    const t = performance.now() - DELAY_MS;
    let i = this.snaps.length - 1;
    while (i > 0 && this.snaps[i].at > t) i--;
    const a = this.snaps[i], b = this.snaps[i + 1] ?? a;
    const k = b === a ? 0 : Math.min(1, Math.max(0, (t - a.at) / (b.at - a.at)));
    const fade = Math.exp(-dt * 12);
    this.slip.x *= fade; this.slip.y *= fade;
    // Thrown food keeps gliding between messages.
    const since = Math.min(0.1, (performance.now() - newest.at) / 1000) * RULES.throwSpeed;
    return {
      ...newest.s,
      flying: newest.s.flying.map(f => ({ ...f, x: f.x + f.fx * since, y: f.y + f.fy * since, gone: f.gone + since })),
      players: newest.s.players.map(p => {
        if (p.id === this.me) return { ...p, x: p.x + this.slip.x, y: p.y + this.slip.y };
        const from = a.s.players.find(q => q.id === p.id) ?? p, to = b.s.players.find(q => q.id === p.id) ?? p;
        const at = { ...p, x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k, fx: to.fx, fy: to.fy };
        // Other cooks are shown slightly in the past and bridges are not, so move riders on with their bridge.
        newest.s.bridges.forEach((now, j) => {
          const before = a.bridges[j], after = b.bridges[j], then = { ...now, x: before.x + (after.x - before.x) * k, y: before.y + (after.y - before.y) * k };
          if (isAboard(then, at)) { at.x += now.x - then.x; at.y += now.y - then.y; }
        });
        return at;
      }),
    };
  }

  send(m: ToServer) { if (this.ws.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(m)); }
  close() { this.done = true; this.ws.close(); }
}
