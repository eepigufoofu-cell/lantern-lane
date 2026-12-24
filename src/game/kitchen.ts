import Phaser from 'phaser';
import { aimOf, hints } from '../engine/game';
import { LEVELS } from '../engine/levels';
import { RULES } from '../engine/rules';
import type { GameEvent, State, Tile } from '../engine/types';
import { dataUri, itemKey, textures } from './art';

const T = 64;
const LEFT = 40, TOP = 76;
export const WORLD = { w: 13 * T + LEFT * 2, h: 9 * T + TOP + 56 };
const LIFT = 14;           // how far counter tops stand above the floor
const TEX = 3;             // texture pixels per world pixel, for sharp art on dense screens
const RATIO = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const px = (x: number) => LEFT + x * T;
const py = (y: number) => TOP + y * T;

interface CookView { root: Phaser.GameObjects.Container; body: Phaser.GameObjects.Image; held: Phaser.GameObjects.Image; walk: number; x: number; y: number }

/** A player using this screen, with the button names for their hints. The tag is shown above their cook. */
export interface Local { id: string; grab: string; work: string; tag: string }
/** Floor tiles for each stage's `tone`: dark, light and the line between. */
const FLOORS = [[0x7fa9a6, 0x8ab3ae, 0x6f9a98], [0xc99a72, 0xd3a67d, 0xb38560], [0x8794b8, 0x92a0c2, 0x7583a8], [0xa88bb0, 0xb297ba, 0x967a9f], [0x9aa974, 0xa5b47f, 0x889765]];
const COLORS = [0xffffff, 0xffd35c, 0x8fe3d3, 0xffa9a0];

/** Draws a State. It never changes one. */
export class Kitchen extends Phaser.Scene {
  private images = new Map<string, HTMLImageElement>();
  private items = new Map<number, Phaser.GameObjects.Image>();
  private cooks = new Map<string, CookView>();
  private thrown: Phaser.GameObjects.Image[] = [];
  private rackBowls: Phaser.GameObjects.Image[] = [];
  private sinkBowls: Phaser.GameObjects.Image[] = [];
  private flames = new Map<number, Phaser.GameObjects.Image>();
  private rain!: Phaser.GameObjects.Graphics;
  private canopy: Phaser.GameObjects.Graphics[] = [];
  private glow!: Phaser.GameObjects.Rectangle;
  private bars!: Phaser.GameObjects.Graphics;
  private marker!: Phaser.GameObjects.Graphics;
  private hints: Phaser.GameObjects.Text[] = [];
  private tags: Phaser.GameObjects.Text[] = [];
  private you!: Phaser.GameObjects.Graphics;
  private planks: Phaser.GameObjects.Container[] = [];
  private built = false;

  constructor() { super('kitchen'); }

  async preloadArt() {
    await Promise.all(Object.entries(textures()).map(async ([key, svg]) => {
      const img = new Image();
      img.src = dataUri(svg);
      await img.decode();
      this.images.set(key, img);
    }));
  }

  create() {
    for (const [key, img] of this.images) {
      const c = document.createElement('canvas');
      c.width = img.width * TEX; c.height = img.height * TEX;
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      this.textures.addCanvas(key, c);
    }
    this.cameras.main.setOrigin(0, 0).setZoom(RATIO);
    this.game.events.emit('kitchen-ready');
  }

  private pic(key: string, x: number, y: number) {
    return this.add.image(x, y, key).setScale(1 / TEX);
  }

  build(s: State) {
    this.children.removeAll(true);
    this.items.clear(); this.cooks.clear(); this.thrown = []; this.rackBowls = []; this.sinkBowls = []; this.flames.clear(); this.canopy = [];
    this.backdrop();
    const g = this.add.graphics().setDepth(0);
    for (const t of s.tiles) this.drawTile(g, s, t);
    this.planks = s.bridges.map(b => this.bridge(b.along, b.w * T, b.h * T));
    for (const p of s.players) {
      const shadow = this.add.ellipse(0, 0, 44, 18, 0x2c1b33, 0.28);
      const body = this.pic(`cook${p.cook}`, 0, 8).setOrigin(0.5, 1);
      const held = this.pic('bowl', 0, 0).setVisible(false);
      const root = this.add.container(px(p.x), py(p.y), [shadow, body, held]);
      this.cooks.set(p.id, { root, body, held, walk: 0, x: p.x, y: p.y });
    }
    this.glow = this.add.rectangle(LEFT, TOP - LIFT, s.cols * T, s.rows * T + LIFT, 0xffc44d, 0.2).setOrigin(0).setDepth(7000).setVisible(false);
    this.you = this.add.graphics().setDepth(8999);
    this.you.fillStyle(0x2c1b33).fillTriangle(-13, -16, 13, -16, 0, 3).fillStyle(0xffffff).fillTriangle(-8, -13, 8, -13, 0, -2);
    this.rain = this.add.graphics().setDepth(7600);
    this.marker = this.add.graphics().setDepth(9000);
    this.bars = this.add.graphics().setDepth(9001);
    const label = (size: string, color: string) => this.add.text(0, 0, '', {
      fontFamily: '"Baloo 2", "Trebuchet MS", sans-serif', fontSize: size, fontStyle: '700', color: '#2c1b33',
      backgroundColor: color, padding: { x: 8, y: 2 },
    }).setOrigin(0.5, 1).setResolution(RATIO * 1.5).setVisible(false);
    const css = COLORS.map(c => `#${c.toString(16).padStart(6, '0')}`);
    this.hints = css.map((c, i) => label('21px', i ? c : '#fff4d9').setDepth(9002 + i));
    this.tags = css.map((c, i) => label('17px', c).setDepth(8995 + i));
    this.built = true;
  }

  /** The courtyard's paper edge and the strings of lanterns. The rooftops behind are in style.css. */
  private backdrop() {
    const g = this.add.graphics().setDepth(-10);
    const W = WORLD.w;
    // Courtyard paving, with a paper edge.
    g.fillStyle(0x2c1b33, 0.35).fillRoundedRect(LEFT - 14, TOP - 6, 13 * T + 36, 9 * T + 38, 18);
    g.fillStyle(0xf6e7c6).fillRoundedRect(LEFT - 14, TOP - 18, 13 * T + 28, 9 * T + 42, 18);
    const colors = [0xe2595f, 0xf2b33d, 0x3fae9c];
    const cord = this.add.graphics().setDepth(8000);
    for (let i = 0; i < 4; i++) {
      const x0 = (i * W) / 4, x1 = ((i + 1) * W) / 4, at = (k: number) => 4 + Math.sin(k * Math.PI) * 20;
      cord.lineStyle(2, 0x2c1b33).beginPath().moveTo(x0, 4);
      for (let k = 0.1; k <= 1.01; k += 0.1) cord.lineTo(x0 + (x1 - x0) * k, at(k));
      cord.strokePath();
      [0.25, 0.5, 0.75].forEach((k, j) => {
        const x = x0 + (x1 - x0) * k, c = colors[(i + j) % 3];
        const l = this.add.container(x, at(k)).setDepth(8001);
        l.add([
          this.add.ellipse(0, 17, 70, 62, c, 0.14), this.add.ellipse(0, 17, 26, 24, c),
          this.add.ellipse(0, 17, 11, 24, 0xfff4d9, 0.5),
          this.add.rectangle(0, 5, 13, 4, 0x2c1b33), this.add.rectangle(0, 33, 3, 9, c),
        ]);
        if (!calm) this.tweens.add({ targets: l, angle: { from: -5, to: 5 }, duration: 1700 + 230 * ((i + j) % 4), yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      });
    }
  }

  /** Planks from bank to bank, with a rope rail and a lantern at each corner. */
  private bridge(along: 'x' | 'y', w: number, h: number) {
    const g = this.add.graphics(), rails = this.add.graphics(), tall = along === 'x';
    g.fillStyle(0x173c52, 0.55).fillRect(tall ? 4 : 0, 8, w - (tall ? 8 : 0), h + (tall ? 0 : 6));
    g.fillStyle(0x7a4a2c).fillRect(tall ? 3 : -5, tall ? -5 : 3, w - (tall ? 6 : -10), h - (tall ? -10 : 6));
    const n = Math.round((tall ? h + 10 : w + 10) / 18), size = (tall ? h + 10 : w + 10) / n;
    for (let i = 0; i < n; i++) {
      const a = -5 + i * size;
      g.fillStyle(i % 2 ? 0xd9a066 : 0xcb8f55);
      if (tall) g.fillRect(7, a + 1, w - 14, size - 2); else g.fillRect(a + 1, 7, size - 2, h - 14);
    }
    rails.lineStyle(4, 0xf6e7c6);
    if (tall) rails.lineBetween(4, 0, 4, h).lineBetween(w - 4, 0, w - 4, h); else rails.lineBetween(0, 4, w, 4).lineBetween(0, h - 4, w, h - 4);
    for (const [x, y] of [[4, 4], [w - 4, 4], [4, h - 4], [w - 4, h - 4]]) rails.fillStyle(0x5a3b38).fillCircle(x, y, 8).fillStyle(0xf2b33d).fillCircle(x, y, 5);
    return this.add.container(0, 0, [g, rails]).setDepth(2);
  }

  private drawTile(g: Phaser.GameObjects.Graphics, s: State, t: Tile) {
    const x = px(t.col), y = py(t.row);
    if (t.type === 'gap') {
      // Looking down between the balconies, with the basket's line across.
      const near = (dc: number, dr: number) => s.tiles[(t.row + dr) * s.cols + t.col + dc]?.type;
      if (LEVELS[s.level].water) {
        const top = t.row && near(0, -1) !== 'gap' ? 0 : LIFT;
        g.fillStyle(0x2f6f8f).fillRect(x, y - (t.row ? 0 : LIFT), T, T + (t.row ? 0 : LIFT));
        if (!top) g.fillStyle(0x235570).fillRect(x, y, T, 9);
        g.lineStyle(3, 0x6fb3cc, 0.8);
        for (const [dx, dy] of (t.col + t.row) % 2 ? [[8, 24], [30, 46]] : [[26, 20], [10, 50]]) g.beginPath().arc(x + dx + 6, y + dy, 6, Math.PI, 0).arc(x + dx + 18, y + dy, 6, Math.PI, 0).strokePath();
      } else {
        g.fillStyle(0x2c1b33).fillRect(x, y - LIFT, T, T + LIFT);
        g.fillStyle(0x3d244b).fillRect(x + (near(-1, 0) === 'gap' ? 0 : 8), y - LIFT, T - (near(-1, 0) === 'gap' ? 0 : 8) - (near(1, 0) === 'gap' ? 0 : 8), T + LIFT);
        if ((t.row + t.col * 2) % 3 === 0) g.fillStyle(0xf2b33d, 0.45).fillRoundedRect(x + 25, y + 14, 14, 20, 3);
      }
      if (t.row && near(0, -1) === 'basket') this.add.graphics().setDepth(y + T).lineStyle(4, 0xc98f45).lineBetween(x + T / 2, y - 8, x + T / 2, y + T + 4);
      if (s.tiles[t.row * s.cols + t.col - 1]?.type === 'basket') g.lineStyle(4, 0xc98f45).lineBetween(x - 10, y + 6, x + T + 10, y + 6);
      return;
    }
    if (t.type === 'floor' || t.type === 'tree') {
      const [dark, light, line] = FLOORS[LEVELS[s.level].tone ?? 0];
      g.fillStyle((t.col + t.row) % 2 ? dark : light).fillRect(x, y, T, T);
      g.fillStyle(line).fillRect(x, y + T - 2, T, 2).fillRect(x + T - 2, y, 2, T);
      if (t.wet) {
        // Neighbouring puddles join up.
        const wet = (dc: number, dr: number) => s.tiles[(t.row + dr) * s.cols + t.col + dc]?.wet ? 0 : 5;
        const l = wet(-1, 0), u = wet(0, -1), w = T - l - wet(1, 0), h = T - u - wet(0, 1);
        const round = (a: number, b: number) => a && b ? 20 : 0;
        g.fillStyle(0x4f9fbe, 0.85).fillRoundedRect(x + l, y + u, w, h, { tl: round(l, u), tr: round(wet(1, 0), u), bl: round(l, wet(0, 1)), br: round(wet(1, 0), wet(0, 1)) });
        g.fillStyle(0xd5ecf5, 0.7).fillEllipse(x + 22, y + 20, 16, 5).fillEllipse(x + 42, y + 42, 12, 4);
      }
      if (t.type === 'tree') {
        g.fillStyle(0x5d4a5f).fillEllipse(x + T / 2, y + T / 2, 64, 58);
        g.fillStyle(0x8a6f78).fillEllipse(x + T / 2, y + T / 2 - 6, 60, 52);
        g.fillStyle(0x5a3b38).fillEllipse(x + T / 2, y + T / 2 - 6, 46, 38);
        this.pic('tree', x + T / 2, y + T / 2 + 10).setOrigin(0.5, 0.95).setScale(0.72 / TEX).setDepth(y + T);
      }
      return;
    }
    const top = y - LIFT, d = y + T - 4;
    const c = this.add.graphics().setDepth(d);
    c.fillStyle(0x8f5a5a).fillRect(x, top + T, T, LIFT);
    c.fillStyle(0x744553).fillRect(x, top + T + LIFT - 4, T, 4);
    c.fillStyle(0xf3dfb8).fillRect(x, top, T, T);
    c.fillStyle(0xe3c795).fillRect(x, top + T - 4, T, 4);
    c.lineStyle(1, 0xe3c795).lineBetween(x + T - 0.5, top, x + T - 0.5, top + T);
    if (t.type !== 'counter') this.pic(t.type, x + T / 2, top + T / 2).setDepth(d + 0.1);
    if (s.rainIn >= 0 && ['grill', 'stove', 'steamer'].includes(t.type)) {
      const a = this.add.graphics().setDepth(7500).setAlpha(0.82).setVisible(false);
      for (let i = 0; i < 4; i++) a.fillStyle(i % 2 ? 0xf6e7c6 : 0xe2595f).fillRect(x + i * 16, top - 30, 16, 30).fillCircle(x + i * 16 + 8, top, 8);
      this.canopy.push(a);
    }
    if (t.type === 'crate') this.pic(`${t.food}:raw`, x + T / 2, top + T / 2 - 1).setDepth(d + 0.2).setScale(0.9 / TEX);
    if (t.type === 'sink') for (let i = 0; i < RULES.bowls; i++)
      this.sinkBowls.push(this.pic('bowl', x + 18 + (i % 2) * 28, top + 26 + Math.floor(i / 2) * 16).setScale(0.62 / TEX).setTint(0xc9b08a).setDepth(d + 0.2 + i / 100));
    if (t.type === 'rack') for (let i = 0; i < RULES.bowls; i++)
      this.rackBowls.push(this.pic('bowl', x + T / 2, top + T / 2 + 6 - i * 8).setDepth(d + 0.2 + i / 100));
  }

  draw(s: State, locals: Local[], dt: number) {
    if (!this.built) return;
    this.bars.clear(); this.marker.clear();
    this.planks.forEach((c, i) => c.setPosition(px(s.bridges[i].x), py(s.bridges[i].y)));
    this.rackBowls.forEach((b, i) => b.setVisible(i < s.cleanBowls));
    this.sinkBowls.forEach((b, i) => b.setVisible(i < s.dirtyBowls));
    for (const c of this.canopy) c.setVisible(s.awning);
    this.rain.clear();
    if (s.rainLeft > 0) {
      this.rain.fillStyle(0x3b5a8c, 0.16).fillRect(LEFT, TOP - LIFT, s.cols * T, s.rows * T + LIFT);
      this.rain.lineStyle(2, 0xd5ecf5, 0.55);
      const fall = calm ? 0 : this.time.now * 0.55;
      for (let i = 0; i < 70; i++) {
        const x = LEFT + ((i * 149) % (s.cols * T)), y = TOP + ((i * 211 + fall) % (s.rows * T - 20));
        this.rain.lineBetween(x, y, x - 4, y + 15);
      }
    }
    this.glow.setVisible(s.lit > 0 && (calm || s.lit > 2 || Math.floor(s.lit * 5) % 2 === 0));

    const burning = s.tiles.some(t => t.flare);
    s.tiles.forEach((t, i) => {
      let flame = this.flames.get(i);
      if (t.flare || flame) {
        if (!flame) { flame = this.pic('flame', px(t.col) + T / 2, py(t.row) + T - 8 - LIFT).setOrigin(0.5, 1).setDepth(py(t.row) + T - 3); this.flames.set(i, flame); }
        flame.setVisible(t.flare).setScale((calm ? 1 : 1 + 0.08 * Math.sin(this.time.now / 60)) / TEX, (calm ? 1 : 1.06 + 0.12 * Math.sin(this.time.now / 90)) / TEX);
      }
      const cx = px(t.col) + T / 2, cy = py(t.row) + T / 2 - LIFT;
      if (t.flare && t.progress > 0) this.bar(cx, cy - 40, t.progress / RULES.spraySeconds, 0x4f9fbe);
      if (t.type === 'crank' && t.progress > 0) this.bar(cx, cy - 34, t.progress / RULES.crankSeconds, 0xf2b33d);
      if (t.type === 'basket' && t.progress > 0) this.bar(cx, cy - 34, t.progress / RULES.sendSeconds, 0xf2b33d);
      if (t.type === 'sink' && t.progress > 0) this.bar(cx, cy - 34, t.progress / RULES.washSeconds, 0x4f9fbe);
      let img = this.items.get(i);
      if (!t.item) { img?.setVisible(false); return; }
      if (burning && t.item.kind === 'extinguisher') {
        const r = 32 + (calm ? 0 : 4 * Math.sin(this.time.now / 110));
        this.marker.lineStyle(5, 0xffffff).strokeCircle(cx, cy, r).lineStyle(3, 0xe0433c).strokeCircle(cx, cy, r);
      }
      const low = t.type === 'floor';
      const x = px(t.col) + T / 2, y = py(t.row) + T / 2 - (low ? 0 : LIFT);
      if (!img) { img = this.pic('bowl', x, y - 2).setDepth(low ? 5 : py(t.row) + T - 3.5); this.items.set(i, img); }
      img.setTexture(itemKey(t.item)).setVisible(true);
      if (t.type === 'board' && t.progress > 0) this.bar(x, y - 34, t.progress / RULES.chopSeconds, 0x3fae9c);
      if ((t.type === 'grill' || t.type === 'stove' || t.type === 'steamer') && t.item.kind === 'food') {
        const done = t.item.prep === 'grilled' || t.item.prep === 'cooked';
        if (!done && t.item.prep !== 'burnt' && t.item.prep !== 'half') this.bar(x, y - 34, t.progress / RULES.cookSeconds, 0xf2b33d);
        if (t.item.prep === 'burnt') this.badge(x + 20, y - 26, true);
        if (done) {
          const danger = RULES.burnSeconds - t.progress < RULES.burnWarning;
          if (!danger || calm || Math.floor(t.progress * 6) % 2) this.badge(x + 20, y - 26, danger);
        }
      }
    });

    const self = locals.length === 1 ? s.players.find(p => p.id === locals[0].id) : undefined;
    const hop = calm ? 0 : Math.abs(Math.sin(this.time.now / 260)) * 5;
    this.you.setVisible(s.players.length > 1 && !!self);
    if (self) this.you.setPosition(px(self.x), py(self.y) - 88 - hop);
    this.tags.forEach((tag, i) => {
      const p = locals.length > 1 ? s.players.find(q => q.id === locals[i]?.id) : undefined;
      tag.setVisible(!!p);
      if (p) tag.setText(locals[i].tag).setPosition(px(p.x), py(p.y) - 82);
    });
    for (const p of s.players) {
      const v = this.cooks.get(p.id)!;
      const speed = Math.hypot(p.x - v.x, p.y - v.y) / Math.max(dt, 0.001);
      v.walk = speed > 0.3 ? v.walk + dt * 13 : 0;
      v.x = p.x; v.y = p.y;
      const back = p.fy < -0.5;
      const bob = calm ? 0 : Math.abs(Math.sin(v.walk)) * 5;
      v.root.setPosition(px(p.x), py(p.y)).setDepth(py(p.y) + 14);
      v.body.setTexture(`cook${p.cook}${back ? 'back' : ''}`).setY(8 - bob)
        .setFlipX(p.fx < -0.1).setAngle(calm ? 0 : Math.sin(v.walk) * 4)
        .setScale((p.dashLeft > 0 ? 1.12 : 1) / TEX, (p.working && !calm ? 0.95 + 0.05 * Math.sin(this.time.now / 45) : 1) / TEX);
      v.root.setAlpha(p.away ? 0.35 : 1);
      v.held.setVisible(!!p.held);
      if (p.held) {
        v.held.setTexture(itemKey(p.held)).setPosition(p.fx * 26, -26 + (back ? -34 : p.fy * 14) - bob).setScale(0.95 / TEX);
        if (back) v.root.sendToBack(v.held); else v.root.bringToTop(v.held);
      }
    }

    // Thrown food rises and falls over its shadow.
    while (this.thrown.length < s.flying.length) this.thrown.push(this.pic('bowl', 0, 0).setDepth(8500));
    this.thrown.forEach((img, i) => {
      const f = s.flying[i];
      img.setVisible(!!f);
      if (!f) return;
      const k = Math.min(1, f.gone / f.reach), up = 24 + 7 * f.reach * Math.sin(Math.PI * k);
      this.marker.fillStyle(0x2c1b33, 0.25).fillEllipse(px(f.x), py(f.y), 30, 12);
      img.setTexture(itemKey(f.item)).setPosition(px(f.x), py(f.y) - up).setScale(0.95 / TEX).setAngle(calm ? 0 : f.gone * 110 * (f.fx < 0 ? -1 : 1));
    });

    this.hints.forEach((hint, i) => this.drawHint(s, hint, locals[i], i, locals.length > 1));
  }

  private drawHint(s: State, hint: Phaser.GameObjects.Text, who: Local | undefined, i: number, shared: boolean) {
    const p = who && s.players.find(q => q.id === who.id);
    const h = p && !p.away && s.phase === 'playing' ? hints(s, p) : null;
    // A ring shows where a throw would land: faint for a tap, and bold while aiming.
    const aim = h && (p!.aim || !h.grab) && aimOf(s, p!), bold = !!p?.aim;
    if (aim) {
      const ax = px(aim.col) + T / 2, ay = py(aim.row) + T / 2 - (aim.type === 'floor' ? 0 : LIFT);
      this.marker.lineStyle(bold ? 9 : 5, 0x2c1b33, bold ? 0.6 : 0.2).strokeEllipse(ax, ay, 40, 30).lineStyle(bold ? 5 : 3, COLORS[i], bold ? 1 : 0.5).strokeEllipse(ax, ay, 40, 30);
    }
    if (!who || !h?.target) { hint.setVisible(false); return; }
    const x = px(h.target.col), y = py(h.target.row) - (h.target.type === 'floor' ? 0 : LIFT);
    const useful = h.grab || h.work;
    // Each player's outline sits inside the last, so two cooks at one station both see theirs.
    this.marker.lineStyle(4, useful ? COLORS[i] : 0x8a6f78, useful ? 1 : 0.5).strokeRoundedRect(x + 2 + i * 4, y + 2 + i * 4, T - 4 - i * 8, T - 4 - i * 8, 9);
    const text = h.note ?? [h.work && `${who.work}  ${h.work}`, h.grab && `${who.grab}  ${h.grab}`].filter(Boolean).join('     ');
    hint.setText(text).setVisible(!!text).setFontSize(shared ? 17 : 21);
    const low = h.target.row < 1;
    const half = hint.width / 2 + 8;
    hint.setPosition(Math.min(WORLD.w - half, Math.max(half, x + T / 2)), low ? y + T + LIFT + 34 : y - 8);
    if (h.target.progress > 0 && !low) hint.y -= 18;
    // Neighbours' hints step down so that they do not cover each other.
    if (shared) hint.y += (low ? 1 : -1) * (i % 2) * 28;
  }

  private bar(x: number, y: number, k: number, color: number) {
    this.bars.fillStyle(0x2c1b33).fillRoundedRect(x - 26, y - 5, 52, 11, 5);
    this.bars.fillStyle(color).fillRoundedRect(x - 24, y - 3, Math.max(7, 48 * Math.min(1, k)), 7, 3);
  }
  private badge(x: number, y: number, danger: boolean) {
    const g = this.bars;
    g.fillStyle(0x2c1b33).fillCircle(x, y, 14).fillStyle(danger ? 0xe0433c : 0x3fae9c).fillCircle(x, y, 12);
    if (danger) g.fillStyle(0xffffff).fillRect(x - 2, y - 8, 4, 9).fillRect(x - 2, y + 4, 4, 4);
    else g.lineStyle(4, 0xffffff).beginPath().moveTo(x - 5, y).lineTo(x - 1, y + 5).lineTo(x + 6, y - 5).strokePath();
  }

  effect(e: GameEvent) {
    if (!this.built || !('x' in e)) return;
    const x = px(e.x), y = py(e.y) - LIFT;
    const puff = (color: number, n: number) => {
      if (calm) return;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, bit = this.add.rectangle(x, y, 7, 5, color).setAngle(a * 57).setDepth(8900);
        this.tweens.add({ targets: bit, x: x + Math.cos(a) * 34, y: y + Math.sin(a) * 26 - 10, alpha: 0, angle: bit.angle + 160, duration: 380, onComplete: () => bit.destroy() });
      }
    };
    if (e.type === 'chop') puff(0xfff4d9, 3);
    if (e.type === 'spray') puff(0xffffff, 6);
    if (e.type === 'splash') puff(0x9fd6e6, 3);
    if (e.type === 'flare') puff(0xe0433c, 14);
    if (e.type === 'doused' || e.type === 'washed') puff(0xffffff, 8);
    if (e.type === 'cooked') puff(0xf2b33d, 8);
    if (e.type === 'burnt' || e.type === 'bin') puff(0x4b3f4c, 8);
    if (e.type === 'refused') this.float(x, y, 'Not ordered', '#ffd9d4');
    if (e.type === 'served') { puff(0xf2b33d, 14); this.float(x, y - 10, `+${e.points}`, '#ffe08a'); }
  }
  private float(x: number, y: number, text: string, color: string) {
    const t = this.add.text(x, y, text, { fontFamily: '"Baloo 2", "Trebuchet MS", sans-serif', fontSize: '30px', fontStyle: '800', color, stroke: '#2c1b33', strokeThickness: 7 })
      .setOrigin(0.5).setDepth(9100).setResolution(RATIO * 1.5);
    this.tweens.add({ targets: t, y: y - 60, alpha: { from: 1, to: 0 }, duration: 1200, ease: 'Cubic.in', onComplete: () => t.destroy() });
  }
}

export async function startKitchen(parent: HTMLElement): Promise<Kitchen> {
  const scene = new Kitchen();
  await scene.preloadArt();
  // Canvas text does not wait for web fonts by itself. Give up after 2 seconds.
  await Promise.race([document.fonts.load("700 20px \"Baloo 2\"").catch(() => null), new Promise(r => setTimeout(r, 2000))]);
  return new Promise(done => {
    const game = new Phaser.Game({
      type: Phaser.AUTO, parent, transparent: true, banner: false,
      width: WORLD.w * RATIO, height: WORLD.h * RATIO,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      input: { keyboard: false, mouse: false, touch: false, gamepad: false },
      audio: { noAudio: true },
      scene,
    });
    game.events.once('kitchen-ready', () => done(scene));
  });
}
