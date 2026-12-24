/**
 * Runs the game on this computer for other people to join.
 *   npm run dev:online   friends on the same network
 *   npm run dev:share    friends anywhere, through a temporary Cloudflare address
 */
import { spawn } from 'node:child_process';
import { networkInterfaces } from 'node:os';

const share = process.argv.includes('--tunnel');
const port = process.env.PORT ?? '8787';
const lan = Object.values(networkInterfaces()).flat()
  .filter(a => a && a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.'))
  // Home routers mostly use 192.168, so that is the likeliest address when there are several.
  .sort((a, b) => Number(b.address.startsWith('192.168.')) - Number(a.address.startsWith('192.168.')))
  .map(a => `http://${a.address}:${port}`);

console.log(`\nOn this computer:      http://localhost:${port}`);
for (const url of lan) console.log(`On the same network:   ${url}`);
if (share) console.log('Anywhere:              wait for the https address ending in trycloudflare.com below');
console.log('');

const args = ['wrangler', 'dev', '--ip', '0.0.0.0', '--port', port];
if (lan[0]) args.push('--var', `LAN_URL:${lan[0]}`);
if (share) args.push('--tunnel');
// Windows only finds npx through its shell.
const child = spawn('npx', args, { stdio: 'inherit', shell: process.platform === 'win32' });
child.on('exit', code => process.exit(code ?? 0));
