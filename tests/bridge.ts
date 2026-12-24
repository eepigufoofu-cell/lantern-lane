/**
 * Two browsers share a room and one cook rides a moving bridge: both must see the cook stay on it, without jumps.
 * Run `npm run dev:online` first, then: npm run test:bridge
 */
import { mkdirSync } from 'node:fs';
import { chromium, type Page } from 'playwright';
import { LEVEL_ORDER } from '../src/engine/levels';
import type { State } from '../src/engine/types';

const url = process.env.URL ?? 'http://localhost:8787/', stage = 'stage39';
mkdirSync('test-output', { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const errors: string[] = [];
const check = (ok: unknown, what: string) => { if (!ok) errors.push(what); };
const open = async (address: string) => {
  const page = await (await browser.newContext({ viewport: { width: 900, height: 700 } })).newPage();
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(`for (const id of ${JSON.stringify(LEVEL_ORDER)}) localStorage.setItem('lantern-lane:stars-' + id, '1')`);
  await page.goto(address);
  return page;
};
const read = (p: Page) => p.evaluate(() => (window as any).lanternLane as State);

const host = await open(url);
await host.click('#friends:visible');
await host.waitForSelector('#startRoom:visible');
const guest = await open(host.url());
await host.waitForFunction(() => document.querySelectorAll('#seats svg').length === 2);
while (!await host.$(`#roomLevels [data-level=${stage}]`)) await host.click('#roomLevels [data-turn-page="1"]');
await host.click(`#roomLevels [data-level=${stage}]`);
await guest.waitForSelector(`[data-level=${stage}][aria-pressed=true]`);
await host.click('#startRoom');
await Promise.all([host, guest].map(p => p.waitForFunction(() => (window as any).lanternLane?.phase === 'playing')));

// The host's cook steps on the bridge and lets go of the keys.
const cook = (await read(host)).players[0];
await host.waitForFunction(y => { const b = (window as any).lanternLane.bridges[0]; return y > b.y + 0.7 && y < b.y + b.h - 0.7; }, cook.y);
const key = cook.x < 6 ? 'KeyD' : 'KeyA';
await host.keyboard.down(key);
await host.waitForFunction(() => { const x = (window as any).lanternLane.players[0].x; return x > 5.8 && x < 7.2; });
await host.keyboard.up(key);
await host.waitForTimeout(500);
/** Watches every frame for 12 seconds: where the bridge is, and where the cook is on it. */
const watch = (p: Page) => p.evaluate(`new Promise(done => {
  const seen = [], t0 = performance.now();
  requestAnimationFrame(function f() {
    const s = window.lanternLane, b = s.bridges[0], c = s.players[0];
    seen.push([performance.now(), b.y, c.y - b.y]);
    if (performance.now() - t0 < 12000) requestAnimationFrame(f); else done(seen);
  });
})`) as Promise<number[][]>;
const [mine, theirs] = await Promise.all([watch(host), watch(guest)]);
const report = Object.fromEntries(([['own cook', mine], ['other cook', theirs]] as const).map(([who, seen]) => {
  const on = seen.map(f => f[2]), slip = Math.max(...on) - Math.min(...on), run = Math.max(...seen.map(f => f[1])) - Math.min(...seen.map(f => f[1]));
  // How much further the bridge moved in one frame than its speed allows.
  const jump = Math.max(...seen.slice(1).map((f, i) => Math.abs(f[1] - seen[i][1]) - 1.1 * (f[0] - seen[i][0]) / 1000));
  check(run > 3, `The bridge hardly moved for the ${who}`);
  check(slip < 0.25, `The ${who} slipped ${slip.toFixed(2)} tiles on the bridge`);
  check(jump < 0.25, `The bridge jumped ${jump.toFixed(2)} tiles for the ${who}`);
  return [who, { frames: seen.length, run: +run.toFixed(2), slip: +slip.toFixed(3), jump: +jump.toFixed(3) }];
}));
await guest.screenshot({ path: 'test-output/bridge.png' });
console.log({ ...report, errors });
await browser.close();
process.exit(errors.length ? 1 : 0);
