import './style.css';
import { createGame, setAway, step } from './engine/game';
import { COOKS, DISH_SETS, RECIPES, RULES, starPoints, starsFor, STEP } from './engine/rules';
import type { GameEvent, Input, LevelId, State } from './engine/types';
import { LEVEL_ORDER, LEVELS, nextLevel } from './engine/levels';
import { COOK_NAMES, cookSvg, dishKey, itemSvg, lanternSvg, partKeys } from './game/art';
import { labels, listen, NOTHING, padIndex, padPresses, padProblem, pads, sideOf, readAnything, readDevices, releaseAll, type Device } from './game/controls';
import { Couch } from './game/couch';
import { newCode, CODE } from './net/protocol';
import { Online, type RoomInfo } from './net/client';
import { startKitchen, type Kitchen, type Local } from './game/kitchen';
import { audio, muted, play, setMuted, unlockSound } from './game/sound';
import { nowPlaying, playMusic } from './game/music';

const $ = <E extends HTMLElement>(id: string) => document.getElementById(id) as E;
let me = 'me';
/** The hosted version has a room server beside it; the single-page version does not. */
const ROOMS = import.meta.env.MODE === 'online';
const store = {
  get: (k: string) => { try { return localStorage.getItem(`lantern-lane:${k}`); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(`lantern-lane:${k}`, v); } catch { /* private mode */ } },
};

let state: State | null = null;
let kitchen: Kitchen;
let paused = false;
/** Counts the rounds played on this page, so that each one can have its own music. */
let round = 0;
let cook = Math.min(COOKS - 1, Number(store.get('cook')) || 0);
/** Most stars won on a stage. Scores saved before stars were kept still count. */
const starsOn = (id: LevelId) => Math.max(Number(store.get(`stars-${id}`)) || 0, starsFor(Number(store.get(`best-${id}`)) || 0, 1, id));
/** One star on a stage, with any number of cooks, opens the next. */
const isOpen = (id: LevelId) => { const i = LEVEL_ORDER.indexOf(id); return i === 0 || starsOn(id) > 0 || starsOn(LEVEL_ORDER[i - 1]) > 0; };
let level: LevelId = LEVEL_ORDER.find(id => id === store.get('level') && isOpen(id)) ?? 'first';
/** Set while several players share this screen. */
let couch: Couch | null = null;

let online: Online | null = null;
const running = () => !!state && state.phase !== 'over' && !paused;

// ---- Start, pause and result screens ----

type Screen = 'start' | 'pause' | 'result' | 'lobby' | 'closed' | 'share';
function show(id: Screen | null) {
  for (const s of ['start', 'pause', 'result', 'lobby', 'closed', 'share']) $(s).hidden = s !== id;
  $('game').inert = id !== null;
  if (id === null) page = -1;
  // On the result screen that is Next stage, or Play again when there is no next stage to offer.
  if (id) ($(id).querySelector<HTMLElement>('[data-first]:not([hidden])') ?? $(id).querySelector<HTMLElement>('button:not([hidden], [disabled])'))?.focus();
}

$('cooks').innerHTML = COOK_NAMES.map((name, i) =>
  `<label><input type="radio" name="cook" id="cook${i}" value="${i}" ${i === cook ? 'checked' : ''}><span>${cookSvg(i)}${name}</span></label>`).join('');
$('cooks').addEventListener('change', e => {
  cook = Number((e.target as HTMLInputElement).value);
  store.set('cook', String(cook));
});
const PAGE = 25;
/** Which 25 stages the picker shows. It follows the chosen stage until the player turns the page. */
let page = -1;
const pageOf = (id: LevelId) => Math.floor(LEVEL_ORDER.indexOf(id) / PAGE);
/** Numbered buttons for one page of stages, and a line about the chosen one. */
function stagePicker(now: LevelId, off: boolean) {
  if (page < 0) page = pageOf(now);
  const from = page * PAGE, last = Math.ceil(LEVEL_ORDER.length / PAGE) - 1;
  const turn = (by: number, text: string, label: string) =>
    `<button class="turn" data-turn-page="${by}" aria-label="${label}" ${page + by < 0 || page + by > last ? 'disabled' : ''}>${text}</button>`;
  return `<div class="pages">${turn(-1, '‹', 'Earlier stages')}<b>Stages ${from + 1} to ${Math.min(from + PAGE, LEVEL_ORDER.length)}<span>${DISH_SETS[page]}</span></b>${turn(1, '›', 'Later stages')}</div>
  <div class="stages">${LEVEL_ORDER.slice(from, from + PAGE).map((id, k) => {
    const i = from + k, n = starsOn(id), open = isOpen(id), label = `Stage ${i + 1}, ${LEVELS[id].name}, ${open ? `${n} of 3 stars` : `locked, win a star on stage ${i}`}`;
    return `<button class="pick" data-level="${id}" aria-pressed="${id === now}" aria-label="${label}" title="${label}" ${off || !open ? 'disabled' : ''}>${i + 1}<i>${'★'.repeat(n)}${'☆'.repeat(3 - n)}</i></button>`;
  }).join('')}</div><p class="about"><b>${LEVEL_ORDER.indexOf(now) + 1}. ${LEVELS[now].name}:</b> ${LEVELS[now].about}</p>`;
}
/** Turns the page of a picker, if that is what was clicked. */
function turnPage(e: Event, box: string, redraw: () => void): boolean {
  const by = (e.target as HTMLElement).closest<HTMLElement>('[data-turn-page]')?.dataset.turnPage;
  if (!by) return false;
  page += Number(by);
  redraw();
  const again = $(box).querySelector<HTMLButtonElement>(`[data-turn-page="${by}"]:not([disabled])`) ?? $(box).querySelector<HTMLButtonElement>('.turn:not([disabled])');
  again?.focus();
  return true;
}
/** The stage a click landed on, if any. */
const stageAt = (e: Event) => (e.target as HTMLElement).closest<HTMLElement>('[data-level]')?.dataset.level as LevelId | undefined;
function drawMenu() {
  $('levels').innerHTML = stagePicker(level, false);
}
/** Tonight's dishes, shown while the round counts down and whenever it is paused. */
const menuCards = (s: State) => s.menu.map(r =>
  `<li>${itemSvg(dishKey[r])}<div><b>${RECIPES[r].name}</b>${RECIPES[r].how}</div></li>`).join('');
$('levels').addEventListener('click', e => {
  if (turnPage(e, 'levels', drawMenu)) return;
  const id = stageAt(e);
  if (!id) return;
  level = id;
  store.set('level', id);
  drawMenu();
  $('levels').querySelector<HTMLElement>(`[data-level=${id}]`)?.focus();
});
drawMenu();
$('lantern').innerHTML = lanternSvg + '<span id="lanternText"></span>';

function begin() {
  unlockSound();
  releaseAll();
  if (couch && !couch.seats.length) return;
  me = 'me';
  state = createGame(couch ? couch.seats.map(({ id, cook }) => ({ id, cook })) : [{ id: me, cook }], (Math.random() * 2 ** 32) >>> 0, level);
  paused = false;
  round++;
  kitchen.build(state);
  lastTickets = '';
  $('keysHelp').hidden = !!couch;
  show(null);
}
function pause(on: boolean, title = 'Paused') {
  if (!state || state.phase === 'over' || paused === on || !$('lobby').hidden) return;
  // The room stops the clock for everybody, then tells every browser.
  if (online) { online.send({ t: 'pause', on }); return; }
  // Carrying on without a missing gamepad sets that cook aside until it is back.
  if (!on && couch) for (const seat of couch.unplugged()) setAway(state, seat.id, true);
  setPaused(on, title);
}
function setPaused(on: boolean, title: string) {
  if (!state) return;
  paused = on;
  releaseAll();
  $('pauseMenu').innerHTML = menuCards(state);
  $('pt').textContent = title;
  $('restart').hidden = !!online;
  show(on ? 'pause' : null);
}
function finish(s: State) {
  const stars = starsFor(s.score, s.players.length, s.level), goals = starPoints(s.level, s.players.length);
  const key = `best-${s.level}${s.players.length > 1 ? `-${s.players.length}p` : ''}`;
  const best = Math.max(s.score, Number(store.get(key)) || 0);
  store.set(key, String(best));
  store.set(`stars-${s.level}`, String(Math.max(stars, starsOn(s.level))));
  $('stars').innerHTML = goals.map((g, i) => `<li class="${i < stars ? 'won' : ''}">${STAR}<span>${g}</span></li>`).join('');
  $('stars').setAttribute('aria-label', `${stars} of 3 stars`);
  $('verdict').textContent = ['The lane went hungry', 'A good first night', 'The queue is growing', 'Talk of the lane'][stars];
  $('final').textContent = String(s.score);
  $('tally').textContent = `${s.served} served, ${s.missed} missed, ${s.tips} in tips. ${s.players.length > 1 ? `Best with ${s.players.length} cooks` : 'Your best'} is ${best}.`;
  releaseAll();
  resultButtons();
  // A short wait stops a held key from skipping the result.
  setTimeout(() => { if (state === null || state.phase === 'over') show('result'); }, 900);
}
const STAR = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l5 11 12 1.500-9 8.200 2.500 12L20 29.500 9.500 35.700l2.500-12-9-8.200L15 14z"/></svg>';

$('play').onclick = begin;
/** Moves on to the next stage, for everyone in the room when playing online. */
$('nextStage').onclick = () => {
  const next = state && nextLevel(state.level);
  if (!next) return;
  if (online) { online.send({ t: 'level', level: next }); online.send({ t: 'start' }); return; }
  level = next;
  store.set('level', next);
  begin();
};
$('again').onclick = () => { if (online) online.send({ t: 'start' }); else begin(); };
$('restart').onclick = begin;
$('resume').onclick = () => pause(false);
$('pauseBtn').onclick = () => pause(true);
$('home').onclick = () => { if (online) { state = null; show('lobby'); } else if (couch) { state = null; drawShare(); show('share'); } else goHome(); };
$('quit').onclick = goHome;
$('leave').onclick = goHome;
$('closedHome').onclick = goHome;
function goHome() {
  online?.close();
  online = null;
  couch = null;
  if (ROOMS && location.hash) history.replaceState(null, '', location.pathname);
  state = null; paused = false;
  $('notice').hidden = true;
  $('keysHelp').hidden = false;
  drawMenu(); show('start');
}

// ---- Several players on this screen ----

$('shareBtn').onclick = () => { unlockSound(); couch = new Couch(); drawShare(); show('share'); };
$('shareLeave').onclick = goHome;
$('shareStart').onclick = begin;

function drawShare() {
  const c = couch!;
  $('shareSeats').innerHTML = [0, 1, 2, 3].map(i => {
    const s = c.seats[i];
    if (!s) return `<li class="empty"><button data-join="${i}" ${nextDevice() ? '' : 'disabled'}>${nextDevice() ? 'Click to join' : 'Connect a gamepad'}</button></li>`;
    return `<li>${cookSvg(s.cook)}<b>${i ? `Player ${i + 1}` : 'Main player'}</b>${labels(s.device).name}
      <span class="seatBtns"><button class="small" data-turn="${s.device}">Change</button><button class="small" data-out="${s.device}">Leave</button></span></li>`;
  }).join('');
  drawPads();
  $('shareLevels').innerHTML = stagePicker(level, false);
  const start = $<HTMLButtonElement>('shareStart');
  start.disabled = !c.seats.length;
  start.textContent = c.seats.length > 1 ? `Start with ${c.seats.length} players` : c.seats.length ? 'Start alone' : 'Waiting for players';
}
/** The device a click seats next: each side of the keyboard, then any gamepad not yet playing. */
function nextDevice(): Device | undefined {
  return (['left', 'right', ...pads().map(p => `pad${p.index}`)] as Device[]).find(d => !couch!.has(d));
}
let padList = '';
function drawPads() {
  const found = pads();
  padList = found.map(p => p.index).join();
  $('padStatus').textContent = padProblem() ?? (found.length
    ? `Gamepads found: ${found.map(p => p.index + 1).join(', ')}. Press any button on one to join.`
    : 'No gamepad found yet. Connect it, then press any button on it.');
}
$('shareSeats').addEventListener('click', e => {
  const b = (e.target as HTMLElement).closest('button');
  if (!b || !couch) return;
  const next = nextDevice();
  if (b.dataset.join && next) couch.join(next, cook);
  if (b.dataset.turn) couch.turn(b.dataset.turn as Device, 1);
  if (b.dataset.out) couch.leave(b.dataset.out as Device);
  drawShare();
  $('shareStart').focus();
});
$('shareLevels').addEventListener('click', e => {
  if (turnPage(e, 'shareLevels', drawShare)) return;
  const id = stageAt(e);
  if (!id) return;
  level = id;
  store.set('level', id);
  drawShare();
  $('shareLevels').querySelector<HTMLElement>(`[data-level=${id}]`)?.focus();
});
/** Joining, changing cook and leaving, for one device on the join screen. */
function shareAction(d: Device, what: 'join' | 'leave' | 'next' | 'back') {
  if (!couch) return;
  if (what === 'join') couch.join(d, cook);
  else if (what === 'leave') couch.leave(d);
  else couch.turn(d, what === 'next' ? 1 : -1);
  const at = document.activeElement?.id;
  drawShare();
  if (what === 'join') $('shareStart').focus(); else if (at) document.getElementById(at)?.focus();
}
/** Any key on a side of the keyboard seats that side. After that, its left and right change the cook. */
addEventListener('keydown', e => {
  if ($('share').hidden || !couch || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  const side = sideOf(e.code);
  // Space still presses whichever button has the focus.
  if (!side || (e.code === 'Space' && document.activeElement instanceof HTMLButtonElement)) return;
  e.preventDefault();
  if (!couch.has(side)) shareAction(side, 'join');
  else if (e.code === 'KeyA' || e.code === 'ArrowLeft') shareAction(side, 'back');
  else if (e.code === 'KeyD' || e.code === 'ArrowRight') shareAction(side, 'next');
});

/** The players on this screen, as the kitchen needs them for hints and name tags. */
function locals(): Local[] {
  if (couch) return couch.seats.map((s, i) => ({ id: s.id, tag: `P${i + 1}`, ...labels(couch!.seats.length === 1 && s.device === 'left' ? 'keys' : s.device) }));
  return [{ id: me, tag: '', grab: 'E', work: 'F' }];
}
function couchInputs(): Record<string, Input> {
  const seats = couch!.seats;
  // Without a second player on the keyboard, the first one may use all of it.
  const devices = seats.map(s => s.device === 'left' && !couch!.has('right') ? 'keys' : s.device);
  const read = readDevices(devices);
  return Object.fromEntries(seats.map((s, i) => [s.id, read[i]]));
}
function watchPads(s: State) {
  const gone = couch!.unplugged();
  for (const seat of couch!.seats) if (!gone.includes(seat) && s.players.find(p => p.id === seat.id)?.away) setAway(s, seat.id, false);
  const lost = gone.find(seat => !s.players.find(p => p.id === seat.id)?.away);
  if (lost) pause(true, `${labels(lost.device).name} is disconnected`);
}

// ---- Rooms ----

const inRoom = () => online?.info?.members.find(m => m.id === online!.me);
const isHost = () => !!online && online.info?.host === online.me;

function openRoom(code: string, create: boolean) {
  unlockSound();
  couch = null;
  $('keysHelp').hidden = false;
  online?.close();
  location.hash = code;
  state = null; paused = false;
  $('roomCode').textContent = code;
  $('seats').innerHTML = '';
  $('lobbyNote').textContent = 'Joining the room…';
  show('lobby');
  online = new Online(code, create, cook, {
    room: drawLobby,
    connection: on => { $('notice').hidden = on; },
    closed: why => {
      online = null; state = null;
      $('closedText').textContent = {
        full: 'This kitchen already has 4 cooks.',
        missing: 'This room has closed. Open a new one and share its link.',
        replaced: 'You opened this room in another tab.',
      }[why];
      show('closed');
    },
    roundStarted: s => {
      me = online!.me;
      if (!s.players.some(p => p.id === me)) return;
      state = s; paused = false; round++;
      releaseAll();
      kitchen.build(s);
      lastTickets = '';
      show(null);
      followPause();
    },
    events: list => { if (state) for (const e of list) { play(e); kitchen.effect(e); if (e.type === 'over') { state = online!.view(0); if (state) finish(state); } } },
  });
}

/** Shows or hides the pause screen to match the room. */
function followPause() {
  const by = online?.info?.paused ?? '', who = online?.info?.members.findIndex(m => m.id === by) ?? -1;
  if (!state || state.phase === 'over' || paused === !!by || !$('lobby').hidden) return;
  setPaused(!!by, by === me ? 'Paused for everyone' : who < 0 ? 'Paused' : `${COOK_NAMES[online!.info!.members[who].cook]} paused the game`);
}
let roomLevel: LevelId | null = null;
function drawLobby(info: RoomInfo) {
  // Turn to the host's choice when it changes.
  if (info.level !== roomLevel) { roomLevel = info.level; page = pageOf(info.level); }
  const mine = inRoom(), host = isHost();
  $('seats').innerHTML = [0, 1, 2, 3].map(i => {
    const m = info.members[i];
    if (!m) return '<li class="empty">Open place</li>';
    const role = [m.id === online!.me && 'You', m.id === info.host && 'Host', !m.here && 'Reconnecting'].filter(Boolean).join(', ');
    return `<li class="${m.here ? '' : 'gone'}">${cookSvg(m.cook)}<b>${COOK_NAMES[m.cook]}</b>${role}</li>`;
  }).join('');
  const taken = new Set(info.members.filter(m => m !== mine).map(m => m.cook));
  $('swap').hidden = info.playing;
  $('roomLevels').innerHTML = stagePicker(info.level, !host);
  $('startRoom').hidden = !host || info.playing;
  $('lobbyNote').textContent = info.playing ? 'A round is being played. You join the next one.'
    : host ? 'Start when everyone is here.' : 'Waiting for the host to start.';
  resultButtons();
  followPause();
}
function resultButtons() {
  const wait = !!online && !isHost();
  $<HTMLButtonElement>('again').disabled = wait;
  $('again').textContent = wait ? 'Waiting for the host' : 'Play again';
  const next = state && nextLevel(state.level), won = !!state && starsFor(state.score, state.players.length, state.level) > 0;
  const go = $<HTMLButtonElement>('nextStage');
  go.hidden = !next || !won || wait;
  if (next) go.textContent = `Next stage: ${LEVELS[next].name}`;
  $('again').classList.toggle('plain', !go.hidden);
  $('home').textContent = online ? 'Back to the room' : couch ? 'Change players' : 'Change cook';
}
$('friends').hidden = !ROOMS;
$('friends').onclick = () => openRoom(newCode(), true);
$('startRoom').onclick = () => online?.send({ t: 'start' });
$('roomLevels').addEventListener('click', e => {
  if (turnPage(e, 'roomLevels', () => drawLobby(online!.info!))) return;
  const id = stageAt(e);
  if (id) online?.send({ t: 'level', level: id });
});
$('swap').onclick = () => {
  const taken = online!.info!.members.map(m => m.cook), now = inRoom()!.cook;
  const next = COOK_NAMES.map((_, n) => (now + n + 1) % COOKS).find(c => !taken.includes(c));
  if (next !== undefined) { cook = next; store.set('cook', String(next)); online!.send({ t: 'cook', cook: next }); }
};
$('copy').onclick = async () => {
  const link = await roomLink();
  $('copy').textContent = await copyText(link) ? 'Link copied' : link;
  setTimeout(() => { $('copy').textContent = 'Copy the link'; }, 2500);
};
/** A localhost link means nothing to a friend, so swap in this computer's network address. */
async function roomLink() {
  if (!['localhost', '127.0.0.1'].includes(location.hostname)) return location.href;
  try {
    const { lan } = await (await fetch('/address')).json();
    if (lan) return `${lan}/${location.hash}`;
  } catch { /* fall back to the address in the browser */ }
  return location.href;
}
async function copyText(text: string) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* plain http pages have no clipboard */ }
  const box = document.createElement('textarea');
  box.value = text;
  $('lobby').append(box);
  box.select();
  const ok = document.execCommand('copy');
  box.remove();
  return ok;
}
const linkedRoom = () => { const c = location.hash.slice(1).toUpperCase(); return ROOMS && CODE.test(c) ? c : null; };
addEventListener('hashchange', () => { const c = linkedRoom(); if (c && c !== online?.code) openRoom(c, false); });
function toggleSound() {
  setMuted(!muted);
  store.set('muted', muted ? '1' : '');
  $('muteBtn').textContent = muted ? 'Sound off' : 'Sound on';
  $('muteBtn').setAttribute('aria-pressed', String(muted));
}
$('muteBtn').onclick = e => { toggleSound(); (e.currentTarget as HTMLElement).blur(); };
if (store.get('muted')) toggleSound();
let musicOff = false;
function toggleMusic() {
  musicOff = !musicOff;
  store.set('musicOff', musicOff ? '1' : '');
  $('musicBtn').textContent = musicOff ? 'Music off' : 'Music on';
  $('musicBtn').setAttribute('aria-pressed', String(musicOff));
}
$('musicBtn').onclick = e => { toggleMusic(); (e.currentTarget as HTMLElement).blur(); };
if (store.get('musicOff')) toggleMusic();
// Someone who arrives by link has not clicked anything yet, and browsers stay silent until they do.
for (const kind of ['pointerdown', 'keydown']) addEventListener(kind, () => { if (state) unlockSound(); });

/** With players sharing the screen, only the main player's device opens the menu. */
const keyboardRules = () => !couch || !couch.main || padIndex(couch.main.device) < 0;

listen(running);
addEventListener('keydown', e => {
  if (e.repeat) return;
  if ((e.code === 'Escape' || e.code === 'KeyP') && keyboardRules()) pause(!paused);
  if (e.code === 'KeyM') toggleSound();
});
addEventListener('blur', () => { if (!online) pause(true); });
document.addEventListener('visibilitychange', () => { if (document.hidden && !online) pause(true); });

// ---- Heads-up display ----

let lastTickets = '';
const labelLight = (l: Local) => ({ E: 'Q', '/': ',', A: 'Y' })[l.grab] ?? 'Q';
function drawHud(s: State) {
  const t = Math.ceil(s.timeLeft);
  $('clock').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  $('clock').classList.toggle('late', t <= RULES.hurrySeconds);
  $('score').textContent = String(s.score);
  const goals = starPoints(s.level, s.players.length);
  const got = starsFor(s.score, s.players.length, s.level);
  $('next').textContent = got === 3 ? 'All 3 stars' : `${goals[got] - s.score} to star ${got + 1}`;

  const sig = s.orders.map(o => o.id).join();
  if (sig !== lastTickets) {
    lastTickets = sig;
    $('orders').innerHTML = s.orders.map(o => {
      return `<li data-id="${o.id}">${itemSvg(dishKey[o.recipe])}<div><b>${RECIPES[o.recipe].name}</b><div class="parts">${partKeys[o.recipe].map(itemSvg).join('')}</div></div><meter-bar><i></i></meter-bar></li>`;
    }).join('');
  }
  s.orders.forEach((o, i) => {
    const li = $('orders').children[i] as HTMLElement;
    li.style.setProperty('--left', String(o.left / RULES.patience));
    li.classList.toggle('late', o.left < 15);
  });
  const lamp = $('lantern');
  lamp.style.setProperty('--charge', String(s.lit > 0 ? s.lit / RULES.lanternSeconds : s.charge));
  lamp.className = s.lit > 0 ? 'lit' : s.charge >= 1 ? 'full' : '';
  $('lanternText').textContent = s.lit > 0 ? `${Math.ceil(s.lit)} s` : s.charge >= 1 ? `Press ${locals().map(l => labelLight(l)).filter((k, i, a) => a.indexOf(k) === i).join(' or ')}` : `${s.charge * 4}/4`;
  const rain = $('weather');
  rain.hidden = s.rainIn < 0 || s.phase !== 'playing';
  if (!rain.hidden) {
    const wet = s.rainLeft > 0;
    rain.textContent = wet ? s.awning ? `Raining for ${Math.ceil(s.rainLeft)} s. The awning is out.` : 'Raining! Crank out the awning.'
      : s.awning ? 'The awning is out.' : s.rainIn < 10 ? `Rain in ${Math.ceil(s.rainIn)} s` : 'Dry for now';
    rain.className = wet && !s.awning ? 'bad' : '';
  }
  const board = $('tonight');
  board.hidden = s.phase !== 'countdown';
  if (!board.hidden && board.dataset.for !== `${s.level}${s.menu}`) {
    board.dataset.for = `${s.level}${s.menu}`;
    $('tonightTitle').textContent = `Stage ${LEVEL_ORDER.indexOf(s.level) + 1}: ${LEVELS[s.level].name}`;
    $('tonightList').innerHTML = menuCards(s);
  }
  const c = $('count');
  c.hidden = s.phase !== 'countdown';
  if (!c.hidden) c.textContent = String(Math.ceil(s.countdown));
}

// ---- Main loop: fixed steps, however fast the screen refreshes ----

let last = 0, owed = 0;
function frame(now: number) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  padMenus();
  const s = state;
  playMusic(audio(), s, running() && !muted && !musicOff, round);
  if (!s) return;
  if (online) {
    owed += dt;
    while (owed >= STEP) { owed -= STEP; online.input(running() ? readAnything() : NOTHING); }
    const v = s.phase === 'over' ? s : online.view(dt);
    if (v) { state = v; kitchen.draw(v, locals(), dt); drawHud(v); }
    return;
  }
  if (couch && running()) watchPads(s);
  if (running()) {
    owed += dt;
    const events: GameEvent[] = [];
    while (owed >= STEP) {
      owed -= STEP;
      step(s, couch ? couchInputs() : { [me]: readAnything() }, STEP);
      events.push(...s.events);
    }
    for (const e of events) { play(e); kitchen.effect(e); }
    if (events.some(e => e.type === 'over')) finish(s);
  }
  kitchen.draw(s, locals(), dt);
  drawHud(s);
}
/** Gamepads can work every screen: up and down to move, A to choose, Start to begin or pause. */
function padMenus() {
  if (!$('share').hidden && pads().map(p => p.index).join() !== padList) drawShare();
  for (const { index, pressed } of padPresses()) {
    if (!pressed.length) continue;
    const device: Device = `pad${index}`, sharing = !$('share').hidden, has = (p: typeof pressed[number]) => pressed.includes(p);
    if (sharing && !couch!.has(device)) { if (has('any')) shareAction(device, 'join'); continue; }
    if (sharing && has('b')) { shareAction(device, 'leave'); continue; }
    if (sharing && (has('left') || has('right'))) { shareAction(device, has('right') ? 'next' : 'back'); continue; }
    // Everything beyond choosing a cook belongs to the main player.
    if (couch && couch.main?.device !== device) continue;

    const screen = document.querySelector<HTMLElement>('.veil:not([hidden])');
    if (has('start')) {
      if (!screen || !$('pause').hidden) pause(!paused);
      else if (!$('lobby').hidden || (online && !$('result').hidden)) online?.send({ t: 'start' });
      else if (sharing || !$('start').hidden || !$('result').hidden) begin();
    } else if (screen) {
      // Up and down step over the stages, which left and right go through. Sharing a screen, left and right change the cook instead.
      const skip = !sharing && (has('up') || has('down'));
      const items = [...screen.querySelectorAll<HTMLElement>('button, input')].filter(el => !(el as HTMLButtonElement).disabled && el.offsetParent
        && (!skip || !el.dataset.level || el === document.activeElement || (el.ariaPressed === 'true' && !document.activeElement?.closest('.stages'))));
      const at = items.indexOf(document.activeElement as HTMLElement);
      const by = has('down') || has('right') ? 1 : has('up') || has('left') ? -1 : 0;
      if (by) items[(Math.max(at, 0) + by + items.length) % items.length]?.focus();
      else if (has('a')) items[at]?.click();
    }
  }
}

async function boot(saved?: { state?: State }) {
  const button = $<HTMLButtonElement>('play');
  try {
    kitchen = await startKitchen($('stage'));
  } catch (err) {
    console.error(err);
    button.textContent = 'The kitchen could not load. Reload to try again.';
    return;
  }
  button.disabled = false;
  button.textContent = 'Open the stall';
  show('start');
  if (saved?.state?.version === 6 && saved.state.phase !== 'over') {
    state = saved.state;
    kitchen.build(state);
    pause(true);
  }
  const code = linkedRoom();
  if (code) openRoom(code, false);
  requestAnimationFrame(t => { last = t; frame(t); });
}

/** For automated play tests: read-only views of the running round and its music. */
Object.defineProperty(window, 'lanternLaneMusic', { get: nowPlaying });
Object.defineProperty(window, 'lanternLane', { get: () => state });

// On claude.ai a new version reloads the page; keep the round that was being played.
const hot = (window as any).claude?.hot;
hot?.snapshot?.(() => ({ state: online || couch ? null : state }));
if (hot?.ready) hot.ready(boot); else void boot(hot?.data);
