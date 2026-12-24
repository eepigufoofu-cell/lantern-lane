/** Two keyboard players and two simulated gamepads share one screen. Run: npm run build, then npm run test:share */
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';
import { preview } from 'vite';
import type { State } from '../src/engine/types';

mkdirSync('test-output', { recursive: true });
const server = await preview({ preview: { port: 4182 } });
const browser = await chromium.launch({ executablePath: process.env.CHROME });
const page = await browser.newPage({ viewport: { width: 1100, height: 860 } });
page.setDefaultTimeout(15000);
const errors: string[] = [];
const check = (ok: unknown, what: string) => { if (!ok) errors.push(what); };
page.on('pageerror', e => errors.push(e.message));
await page.addInitScript(`window.pads = [0, 1].map(index => ({ index, connected: true, axes: [0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) }));
  Object.defineProperty(navigator, 'getGamepads', { value: () => window.pads });`);
const js = (code: string) => page.evaluate(code);
const press = async (pad: number, button: number) => {
  await js(`pads[${pad}].buttons[${button}].pressed = true`); await page.waitForTimeout(130);
  await js(`pads[${pad}].buttons[${button}].pressed = false`); await page.waitForTimeout(130);
};
const A = 0, B = 1, START = 9;
const read = () => page.evaluate(() => (window as any).lanternLane as State);
const seats = () => page.locator('#shareSeats svg').count();

await page.goto('http://localhost:4182/');
await page.click('#shareBtn:visible');
check(await page.isDisabled('#shareStart'), 'Could start with nobody');
// Clicking fills the seats in turn, and the boxes say so.
for (let i = 0; i < 4; i++) await page.click('#shareSeats [data-join]');
check(await seats() === 4, 'Clicking did not seat 4 players');
await page.click('#shareLeave'); await page.click('#shareBtn');
check(await seats() === 0, 'Going back did not clear the seats');
check((await page.textContent('#padStatus'))!.includes('1, 2'), 'The gamepads were not listed');
// Any button joins, even on a gamepad that numbers its buttons oddly; any key on a side does too.
await press(0, 7);
await page.keyboard.press('w');
await page.keyboard.press('ArrowUp');
await press(1, A);
await page.keyboard.press('e');
check(await seats() === 4, `Expected 4 players, got ${await seats()}`);
await press(1, B); check(await seats() === 3, 'B did not leave');
await press(1, A); check(await seats() === 4, 'Could not join again');
await page.screenshot({ path: 'test-output/share-join.png' });
await press(1, START); check(await page.isVisible('#share'), 'A second player started the round');
await press(0, START);
await page.waitForFunction(() => (window as any).lanternLane?.phase === 'playing');

// Each device moves its own cook and nobody else's.
const moves: [string, () => Promise<unknown>, () => Promise<unknown>][] = [
  ['gamepad 1', () => js('pads[0].axes = [0, -1]'), () => js('pads[0].axes = [0, 0]')],
  ['left keyboard', () => page.keyboard.down('w'), () => page.keyboard.up('w')],
  ['right keyboard', () => page.keyboard.down('ArrowDown'), () => page.keyboard.up('ArrowDown')],
  ['gamepad 2', () => js('pads[1].axes = [0, 1]'), () => js('pads[1].axes = [0, 0]')],
];
for (const [i, [name, on, off]] of moves.entries()) {
  const a = (await read()).players;
  await on(); await page.waitForTimeout(300); await off(); await page.waitForTimeout(80);
  const moved = (await read()).players.map((p, j) => Math.hypot(p.x - a[j].x, p.y - a[j].y) > 0.05);
  check(moved.every((m, j) => m === (j === i)), `${name} moved ${JSON.stringify(moved)}`);
}
// All four take something at the same moment.
await js(`Object.assign(lanternLane.players[0], { x: 1.5, y: 1.35, fx: 0, fy: -1 }); Object.assign(lanternLane.players[1], { x: 2.5, y: 1.35, fx: 0, fy: -1 });
  Object.assign(lanternLane.players[2], { x: 9.5, y: 1.35, fx: 0, fy: -1 }); Object.assign(lanternLane.players[3], { x: 1.35, y: 3.5, fx: -1, fy: 0 });
  // Some menus leave this counter without a crate.
  lanternLane.tiles.find(t => t.col === 9 && t.row === 0).item = { kind: 'food', food: 'corn', prep: 'raw', by: [] };`);
await page.waitForTimeout(150);
await page.screenshot({ path: 'test-output/share-play.png' });
await js('pads.forEach(p => p.buttons[0].pressed = true)');
await page.keyboard.down('e'); await page.keyboard.down('/'); await page.waitForTimeout(150);
await js('pads.forEach(p => p.buttons[0].pressed = false)');
await page.keyboard.up('e'); await page.keyboard.up('/');
check((await read()).players.every(p => p.held), 'Somebody could not pick up at the same time as the others');

// Only the main player's gamepad opens and closes the menu.
await page.keyboard.press('Escape'); check(await page.isHidden('#pause'), 'The keyboard paused a gamepad-led game');
await press(1, START); check(await page.isHidden('#pause'), 'A second gamepad paused the game');
await press(0, START); check(await page.isVisible('#pause'), 'The main player could not pause');
await press(0, A); check(await page.isHidden('#pause'), 'The main player could not resume');
check((await read()).players[0].held, 'Resuming with A also put the food down');

// A flat battery pauses the round; carrying on sets that cook aside until the gamepad is back.
await js('pads[1].connected = false');
await page.waitForSelector('#pause:visible');
check((await page.textContent('#pt'))!.includes('Gamepad 2'), 'The pause screen did not name the missing gamepad');
await press(0, A);
check((await read()).players[3].away, 'The missing player was not set aside');
await js('pads[1].connected = true'); await page.waitForTimeout(200);
check(!(await read()).players[3].away && await page.isHidden('#pause'), 'The gamepad did not come back');

await js('lanternLane.timeLeft = 0.1');
await page.waitForSelector('#result:visible');
await press(1, A); check(await page.isVisible('#result'), 'A second player restarted the game');
await press(0, A);
await page.waitForFunction(() => (window as any).lanternLane?.phase === 'countdown');
check((await read()).players.length === 4, 'Players were lost between rounds');
console.log({ errors });
await browser.close(); await server.close();
process.exit(errors.length ? 1 : 0);
