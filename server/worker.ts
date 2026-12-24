import { DurableObject } from 'cloudflare:workers';
import { CODE } from '../src/net/protocol';
import { Room, type Connection } from '../src/net/room';

interface Env { ROOMS: DurableObjectNamespace<KitchenRoom>; ASSETS: Fetcher; /** Set only by host.mjs, when the game runs on somebody's own computer. */ LAN_URL?: string }

export default {
  fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/address') return Response.json({ lan: env.LAN_URL ?? null });
    const code = url.pathname.match(/^\/ws\/([^/]+)$/)?.[1];
    if (!code) return env.ASSETS.fetch(request);
    if (!CODE.test(code)) return new Response('Bad room code', { status: 400 });
    if (request.headers.get('Upgrade') !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
    return env.ROOMS.get(env.ROOMS.idFromName(code)).fetch(request);
  },
} satisfies ExportedHandler<Env>;

/** One Durable Object per room code. Everything lives in memory and ends with the room. */
export class KitchenRoom extends DurableObject<Env> {
  private room = new Room();
  private timer: ReturnType<typeof setInterval> | null = null;

  override async fetch(): Promise<Response> {
    const { 0: client, 1: socket } = new WebSocketPair();
    socket.accept();
    const conn: Connection = { send: text => socket.send(text), close: () => socket.close(1000) };
    let budget = 80, refilled = Date.now();
    socket.addEventListener('message', e => {
      const now = Date.now();
      budget = Math.min(80, budget + (now - refilled) * 0.04);
      refilled = now;
      if (--budget < 0) return socket.close(1008, 'Too many messages');
      this.room.receive(conn, e.data, now);
      this.wake();
    });
    const gone = () => { this.room.leave(conn, Date.now()); };
    socket.addEventListener('close', gone);
    socket.addEventListener('error', gone);
    return new Response(null, { status: 101, webSocket: client });
  }

  private wake() {
    this.timer ??= setInterval(() => {
      this.room.tick(Date.now());
      // With nobody connected the timer stops, so an abandoned room costs nothing.
      if (this.room.empty && this.timer) { clearInterval(this.timer); this.timer = null; }
    }, 1000 / 60);
  }
}
