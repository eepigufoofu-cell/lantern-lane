# Lantern Lane

An original co-op night-market cooking game for the browser, for 1 to 4 players.

## Play

- `npm install`, then `npm run dev` for solo play
- 250 stages. One star opens the next, and each round draws its menu at random. Every 25 stages have their own set of 12 dishes, 120 in all: the later sets bring fruit platters, desserts, a tea garden, tacos, pasta and a winter table.
- The order list refills to at least 3 dishes, and holds up to 4, so there is always something to start on.
- E also drops what you hold on the floor when no station is in front of you, and picks it up again.
- 14 stages have bridges that slide along a river. They carry whoever stands on them, and nobody can fall in.
- F throws the food in your hands the way you face: about 2 tiles for a tap, up to 5 the longer you hold it. A ring shows where it
  will land, and E cancels by putting the food down. A teammate with empty hands
  or a bowl that needs it catches it, and boards, grills, pots, steamers and bowls it passes over take what they can use.
- Food left on the heat burns and then catches fire. Carry the extinguisher to the fire and hold F to put it out.
- One of 31 tunes plays each round (6 lively market tunes, 19 gentle and wintry songs and 6 old carols that are free for anyone to use), and it speeds up for the last 30 seconds. "Music on" turns it off.
- "Share this screen" on the start page seats up to 4 players on one computer: two on the keyboard, the rest on gamepads.
  The first to join is the main player and runs the menus.
- `npm run dev:online` for shared rooms with friends on the same network. It prints the address to give them.
- `npm run dev:share` for friends anywhere, through a temporary Cloudflare address. No account needed.

Both open the game to other people, so stop them with Ctrl+C when you finish. Your computer has to stay on while you play.

Keyboard and gamepad both work, and one player can switch between them. Gamepad: left stick or d-pad to move,
A pick up, X work or throw, B dash, Y lantern, Start to begin or pause. Some browsers only allow gamepads on https or localhost.

## Put it online

You need a free Cloudflare account. On your own computer:

1. `npm install`
2. `npx wrangler login` and approve in the browser
3. `npm run deploy`, which prints the public address

## Test

- `npm test` checks the rules and the room server, including whole rounds played by a bot
- `npm run build`, then `npm run test:browser` plays the last minute of a solo round
- `npm run build`, then `npm run test:share` puts four players on one screen
- `npm run dev:online`, then `npm run test:online` in a second terminal puts four browsers in one room
- `npm run dev:online`, then `npm run test:bridge` checks that a cook rides a moving bridge smoothly online

`CHROME=/path/to/chrome` picks the browser for the browser tests.

## Layout

- `src/engine`: the rules, with no graphics, browser or network code
- `src/net`: messages, the room, and the browser's side of the connection
- `server`: the Cloudflare Worker, one Durable Object per room
- `src/game`: art, sound, controls and drawing
