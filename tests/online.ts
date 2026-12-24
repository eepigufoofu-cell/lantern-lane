/**
 * Four browsers join one room by link and play the start of a round against a local room server.
 * Run `npm run dev:online` first, then: npm run test:online
 */
import { mkdirSync } from 'node:fs';
import { chromium, type Page } from 'playwright';
import type { State } from '../src/engine/types';
import { bot } from './bot';

const url = process.env.URL ?? 'http://localhost:8787/';
mkdirSync('test-output', { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const errors: string[] = [];
const check = (ok: unknown, what: string) => { if (!ok) errors.push(what); };
const open = async (address: string, draws = false) => {
  const page = await (await browser.newContext({ viewport: { width: 900, height: 700 } })).newPage();
  page.on('pageerror', e => errors.push(e.message));
  // Without a graphics card four kitchens share a few processor cores and crawl, so only the host
  // paints. The other browsers run everything else: network, prediction, controls and page.
  if (!draws) await page.addInitScript(`for (const gl of [WebGLRenderingContext, WebGL2RenderingContext])
    gl.prototype.drawElements = gl.prototype.drawArrays = () => {};`);
  await page.addInitScript(`localStorage.setItem('lantern-lane:stars-first', '1')`);
  await page.goto(address);
  return page;
};
const read = (p: Page) => p.evaluate(() => (window as any).lanternLane as State | null);

const host = await open(url, true);
await host.click('#friends:visible');
await host.waitForSelector('#startRoom:visible');
const link = host.url();
const pages = [host];
for (let i = 0; i < 3; i++) { const p = await open(link); await p.waitForSelector('#seats svg'); pages.push(p); }
await host.waitForFunction(() => document.querySelectorAll('#seats svg').length === 4);
check(await pages[1].isHidden('#startRoom'), 'A guest could start the round');
await host.click('#roomLevels [data-level=festival]');
await pages[2].waitForSelector('[data-level=festival][aria-pressed=true]');
await host.click('#roomLevels [data-level=first]');
await host.screenshot({ path: 'test-output/lobby.png' });
const fifth = await open(link);
await fifth.waitForSelector('#closed:visible');
check((await fifth.textContent('#closedText'))!.includes('already has 4'), 'The fifth player was not told the room is full');
await fifth.close();

await host.click('#startRoom');
await Promise.all(pages.map(p => p.waitForFunction(() => (window as any).lanternLane?.phase === 'playing')));

const seconds = Number(process.env.SECONDS ?? 75), until = Date.now() + seconds * 1000;
const drive = async (page: Page, id: string) => {
  const down = new Set<string>();
  let pressed = 0, traced = 0;
  while (Date.now() < until) {
    const s = await read(page);
    if (!s || s.phase !== 'playing') break;
    if (process.env.TRACE && Date.now() - traced > 1000) { traced = Date.now(); const q = s.players[0]; console.log(s.timeLeft.toFixed(0), q.x.toFixed(2), q.y.toFixed(2), JSON.stringify(q.held)?.slice(0, 60), s.flying.length, q.aim, s.orders.map(o => o.recipe).join("+"), JSON.stringify(bot(s, 0.22, id)).slice(0, 60), s.tiles.filter(t => t.item).map(t => `${t.type}${t.col},${t.row}`).join(' ')); }
    const i = bot(s, 0.22, id), want = new Set<string>();
    if (i.x) want.add(i.x > 0 ? 'KeyD' : 'KeyA');
    if (i.y) want.add(i.y > 0 ? 'KeyS' : 'KeyW');
    if (i.work) want.add('KeyF');
    // The browser learns about a press a moment later, so press in pulses.
    if (i.grab && !down.has('KeyE') && Date.now() - pressed > 500) { want.add('KeyE'); pressed = Date.now(); }
    for (const k of down) if (!want.has(k)) { await page.keyboard.up(k); down.delete(k); }
    for (const k of want) if (!down.has(k)) { await page.keyboard.down(k); down.add(k); }
    await page.waitForTimeout(25);
  }
  for (const k of down) await page.keyboard.up(k);
};
const fps = await Promise.all(pages.map(p => p.evaluate(`new Promise(done => {
  let n = 0; const t0 = performance.now();
  requestAnimationFrame(function f() { n++; if (performance.now() - t0 < 1500) requestAnimationFrame(f); else done(Math.round(n / 1.5)); });
})`)));
const start = (await read(host))!.players.map(p => [p.x, p.y]);
/** The other three keep moving in the open half of the kitchen, out of the cook's way. */
const pace = async (page: Page, n: number) => {
  for (let i = 0; Date.now() < until; i++) {
    const key = ['KeyS', 'KeyD', 'KeyW', 'KeyA'][(i + n) % 4];
    await page.keyboard.down(key); await page.waitForTimeout(i ? 160 : 500); await page.keyboard.up(key);
  }
};
await Promise.all(pages.map((p, i) => i ? pace(p, i) : drive(p, 'p1')));
await host.screenshot({ path: 'test-output/online.png' });

await host.waitForTimeout(600);
const views = await Promise.all(pages.map(read));
const [a] = views;
check(a!.served > 0, 'Nothing was served');
check(views.every(v => v!.score === a!.score && v!.served === a!.served), 'Scores differ between browsers');
check(views.every(v => v!.players.every((p, i) => Math.hypot(p.x - a!.players[i].x, p.y - a!.players[i].y) < 0.05)), 'Resting positions differ between browsers');
check(a!.players.every((p, i) => Math.hypot(p.x - start[i][0], p.y - start[i][1]) > 0.1), 'Somebody never moved');

const songs = await Promise.all(pages.map(p => p.evaluate(() => (window as any).lanternLaneMusic.song)));
check(!!songs[0] && songs.every(s => s === songs[0]), `Different music in one room: ${songs}`);

// Pausing stops the clock in every browser, and anyone can carry on.
await pages[1].click('#pauseBtn');
await Promise.all(pages.map(p => p.waitForSelector('#pause:visible')));
await host.waitForTimeout(400);
const stopped = (await read(host))!.timeLeft;
await host.waitForTimeout(1500);
check((await read(host))!.timeLeft === stopped, 'The clock ran while paused');
await host.screenshot({ path: 'test-output/online-pause.png' });
await host.click('#resume');
await Promise.all(pages.map(p => p.waitForSelector('#pause', { state: 'hidden' })));
await host.waitForTimeout(700);
check((await read(pages[2]))!.timeLeft < stopped, 'The clock did not start again');

// A reload is a dropped connection followed by a return to the same place.
const before = a!.players[3];
await pages[3].reload();
await pages[3].waitForFunction(() => (window as any).lanternLane?.phase === 'playing');
const back = (await read(pages[3]))!.players[3];
check(!back.away && Math.hypot(back.x - before.x, back.y - before.y) < 0.3, 'A returning player lost their place');
await pages[2].close();
await host.waitForFunction(() => (window as any).lanternLane.players[2].away);
await pages[0].close();
await pages[1].waitForTimeout(500);
const last = await read(pages[1]);
check(last!.phase === 'playing' && last!.players[0].away, 'The round stopped when the host left');

console.log({ seconds, fps, score: a!.score, served: a!.served, missed: a!.missed, menu: a!.menu.join(), held: JSON.stringify(a!.players[0].held), errors });
await browser.close();
process.exit(errors.length ? 1 : 0);
