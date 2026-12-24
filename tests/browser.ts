/**
 * Plays the last minute of a round in a real browser with real key presses.
 * Whole rounds are covered, much faster, by engine.test.ts. Run: npm run test:browser
 */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { preview } from 'vite';
import type { State } from '../src/engine/types';
import { bot } from './bot';

const shots = 'test-output';
mkdirSync(shots, { recursive: true });
const server = await preview({ preview: { port: 4179 } });
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
const errors: string[] = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => m.type() === 'error' && errors.push(`${m.text()} ${m.location().url}`));

// Open every stage, as if each had been won.
await page.addInitScript(`for (const id of ['first', 'festival', 'rain', 'balcony']) localStorage.setItem('lantern-lane:stars-' + id, '1')`);
await page.goto('http://localhost:4179/');
await page.waitForSelector('#play:not([disabled])');
await page.screenshot({ path: `${shots}/start.png` });
await page.click('#cook2 + span');
await page.click('#levels [data-level=first]');
// The same menu and orders every time. Set late, because loading the game needs real randomness.
await page.evaluate('{ const real = Math.random; Math.random = () => { Math.random = real; return 0.3; }; }');
await page.click('#play');

await page.waitForFunction(() => (window as any).lanternLane?.phase === 'playing');
await page.evaluate(() => { (window as any).lanternLane.timeLeft = 60; });

const down = new Set<string>();
const read = () => page.evaluate(() => (window as any).lanternLane as State);
const began = Date.now();
let s = await read(), shot = 0, paused = false, frames = 0;
while (s.phase !== 'over' && Date.now() - began < 90_000) {
  const i = bot(s, 0.22), want = new Set<string>();
  if (i.x) want.add(i.x > 0 ? 'KeyD' : 'KeyA');
  if (i.y) want.add(i.y > 0 ? 'KeyS' : 'KeyW');
  if (i.work) want.add('KeyF');
  if (i.grab) want.add('KeyE');
  for (const k of down) if (!want.has(k)) { await page.keyboard.up(k); down.delete(k); }
  for (const k of want) if (!down.has(k)) { await page.keyboard.down(k); down.add(k); }
  frames++;
  const elapsed = 60 - s.timeLeft;
  if (elapsed > [4, 9, 15, 25, 40][shot]) await page.screenshot({ path: `${shots}/play${shot++}.png` });
  if (!paused && elapsed > 20) {
    paused = true;
    for (const k of down) await page.keyboard.up(k);
    down.clear();
    await page.keyboard.press('Escape');
    const a = (await read()).timeLeft;
    await page.waitForTimeout(700);
    if ((await read()).timeLeft !== a) errors.push('The clock ran while paused');
    await page.screenshot({ path: `${shots}/pause.png` });
    await page.click('#resume');
  }
  await page.waitForTimeout(12);
  s = await read();
}
for (const k of down) await page.keyboard.up(k);
await page.waitForSelector('#result:not([hidden])');
await page.screenshot({ path: `${shots}/result.png` });
if (!s.served) errors.push('No dish was served');
const seconds = Math.round((Date.now() - began) / 1000);
await page.click('#again');
await page.waitForTimeout(1500);
if ((await read()).score !== 0) errors.push('The second round did not start clean');
await page.setViewportSize({ width: 720, height: 640 });
await page.waitForTimeout(400);
await page.screenshot({ path: `${shots}/small.png` });
console.log({ score: s.score, served: s.served, missed: s.missed, phase: s.phase, seconds, frames, errors });
await browser.close();
await server.close();
process.exit(errors.length || s.phase !== 'over' ? 1 : 0);
