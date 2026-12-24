import { createGame, setAway, stepWith } from '../engine/game';
import { LEVELS } from '../engine/levels';
import { COOKS, STEP } from '../engine/rules';
import type { GameEvent, Input, LevelId, State } from '../engine/types';
import { encode, MAX_PLAYERS, packState, unpackInput, type ToClient, type ToServer } from './protocol';

export interface Connection { send(text: string): void; close(): void }

interface Seat {
  id: string; token: string; cook: number;
  conn: Connection | null;
  /** When the connection was lost, in milliseconds. */
  goneAt: number;
  queue: Input[];
  /** Number of the last input used, so that browser knows which of its guesses are settled. */
  ack: number;
}

export const SEAT_KEPT_MS = 60_000;
const SEND_EVERY_MS = 50;

/** One kitchen shared by up to 4 players. Knows nothing about sockets, so it can run on any server. */
export class Room {
  seats: Seat[] = [];
  state: State | null = null;
  level: LevelId = 'first';
  round = 0;
  /** The player who paused the round, or empty while it runs. */
  paused = '';
  private nextId = 1;
  private last = 0;
  private owed = 0;
  private sentAt = 0;
  private events: GameEvent[] = [];

  constructor(private random: () => number = Math.random, private newToken: () => string = () => crypto.randomUUID()) {}

  get empty() { return this.seats.every(s => !s.conn); }
  get playing() { return !!this.state && this.state.phase !== 'over'; }
  /** The longest-seated player who is connected. */
  get host() { return this.seats.find(s => s.conn)?.id ?? ''; }

  receive(conn: Connection, text: unknown, now: number) {
    if (typeof text !== 'string' || text.length > 4096) return;
    let m: ToServer;
    try { m = JSON.parse(text); } catch { return; }
    if (!m || typeof m !== 'object') return;
    this.forget(now);
    if (m.t === 'hello') return this.hello(conn, m, now);

    const seat = this.seats.find(s => s.conn === conn);
    if (!seat) return;
    const isHost = seat.id === this.host;
    if (m.t === 'in') {
      if (!Array.isArray(m.list) || m.list.length > 30 || !Number.isInteger(m.seq)) return;
      m.list.forEach((raw, i) => {
        const input = unpackInput(raw);
        // Sockets keep order, so an unexpected number can only be a repeat or a broken client.
        if (input && m.seq + i === seat.ack + seat.queue.length + 1 && seat.queue.length < 120) seat.queue.push(input);
      });
    } else if (m.t === 'cook' && !this.playing) {
      if (this.freeCooks(seat).includes(m.cook)) { seat.cook = m.cook; this.tellRoom(); }
    } else if (m.t === 'level' && isHost && !this.playing && Object.hasOwn(LEVELS, m.level)) {
      this.level = m.level;
      this.tellRoom();
    } else if (m.t === 'start' && isHost && !this.playing) this.start(now);
    else if (m.t === 'pause' && this.playing && this.state!.players.some(p => p.id === seat.id) && !!m.on !== !!this.paused) {
      this.paused = m.on ? seat.id : '';
      this.tellRoom();
    }
  }

  private hello(conn: Connection, m: Extract<ToServer, { t: 'hello' }>, now: number) {
    if (this.seats.some(s => s.conn === conn)) return;
    let seat = typeof m.token === 'string' ? this.seats.find(s => s.token === m.token && (!s.conn || m.mine === true)) : undefined;
    if (seat?.conn) {
      this.tell(seat.conn, { t: 'sorry', why: 'replaced' });
      const old = seat.conn;
      seat.conn = null;
      old.close();
    }
    if (!seat) {
      const why = this.seats.length === 0 && m.create !== true ? 'missing' : this.seats.length >= MAX_PLAYERS ? 'full' : null;
      if (why) { this.tell(conn, { t: 'sorry', why }); conn.close(); return; }
      const free = this.freeCooks();
      seat = { id: `p${this.nextId++}`, token: this.newToken(), cook: free.includes(m.cook) ? m.cook : free[0], conn: null, goneAt: 0, queue: [], ack: 0 };
      this.seats.push(seat);
    }
    seat.conn = conn;
    seat.queue = [];
    seat.ack = 0;
    if (this.state) setAway(this.state, seat.id, false);
    this.tell(conn, { t: 'welcome', you: seat.id, token: seat.token });
    this.tellRoom();
    if (this.playing) this.tell(conn, this.snapshot([]));
    this.last ||= now;
  }

  leave(conn: Connection, now: number) {
    const seat = this.seats.find(s => s.conn === conn);
    if (!seat) return;
    seat.conn = null;
    seat.goneAt = now;
    seat.queue = [];
    if (this.playing) setAway(this.state!, seat.id, true);
    // With nobody left who could carry on, a paused round would block anyone waiting for the next one.
    if (this.paused && !this.seats.some(s => s.conn && this.state!.players.some(p => p.id === s.id))) this.paused = '';
    this.tellRoom();
  }

  /** Call often. Runs the kitchen up to the present and sends the result 20 times a second. */
  tick(now: number) {
    const dt = Math.min(0.25, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    this.forget(now);
    if (!this.playing || this.paused) return;
    const s = this.state!;
    this.owed += dt;
    while (this.owed >= STEP && s.phase !== 'over') {
      this.owed -= STEP;
      const inputs: Record<string, Input[]> = {};
      for (const seat of this.seats) {
        // One input per step; two while a delayed burst is being worked off.
        const take = seat.queue.splice(0, seat.queue.length > 9 ? 2 : 1);
        seat.ack += take.length;
        inputs[seat.id] = take;
      }
      stepWith(s, inputs, STEP);
      this.events.push(...s.events);
    }
    if (now - this.sentAt >= SEND_EVERY_MS - 2 || s.phase === 'over') {
      this.sentAt = now;
      this.tellAll(this.snapshot(this.events));
      this.events = [];
      if (s.phase === 'over') this.tellRoom();
    }
  }

  private start(now: number) {
    const cooks = this.seats.filter(s => s.conn);
    this.state = createGame(cooks.map(s => ({ id: s.id, cook: s.cook })), (this.random() * 2 ** 32) >>> 0, this.level);
    this.round++;
    this.paused = '';
    this.events = [];
    this.owed = 0;
    this.last = now;
    this.tellRoom();
    this.tellAll(this.snapshot([]));
  }

  private snapshot(events: GameEvent[]): ToClient {
    return { t: 'snap', round: this.round, acks: Object.fromEntries(this.seats.map(s => [s.id, s.ack])), events, s: packState(this.state!) };
  }

  /** Gives up places whose owner has been gone for a minute. */
  private forget(now: number) {
    const before = this.seats.length;
    this.seats = this.seats.filter(s => s.conn || now - s.goneAt < SEAT_KEPT_MS);
    if (this.seats.length !== before) this.tellRoom();
  }

  private freeCooks(except?: Seat) {
    return Array.from({ length: COOKS }, (_, c) => c).filter(c => !this.seats.some(s => s !== except && s.cook === c));
  }

  private tellRoom() {
    const inRound = new Set(this.playing ? this.state!.players.map(p => p.id) : []);
    this.tellAll({
      t: 'room', host: this.host, level: this.level, round: this.round, playing: this.playing, paused: this.paused,
      members: this.seats.map(s => ({ id: s.id, cook: s.cook, here: !!s.conn, playing: inRound.has(s.id) })),
    });
  }
  private tellAll(m: ToClient) {
    const text = encode(m);
    for (const s of this.seats) if (s.conn) this.push(s.conn, text);
  }
  private tell(conn: Connection, m: ToClient) { this.push(conn, encode(m)); }
  private push(conn: Connection, text: string) {
    try { conn.send(text); } catch { /* its close event follows and frees the seat */ }
  }
}
