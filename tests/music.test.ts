import { describe, expect, it } from 'vitest';
import { createGame, IDLE, step } from '../src/engine/game';
import { LEVEL_ORDER } from '../src/engine/levels';
import { RULES, STEP } from '../src/engine/rules';
import { halfBeatLength, rushOf, SONGS, songFor } from '../src/game/music';

describe('music', () => {
  const round = (seed: number, level = 'first') => createGame([{ id: 'a', cook: 0 }], seed, level);
  it('fills every bar of every tune', () => {
    for (const s of SONGS) {
      const beats = s.bass.length;
      expect([6, 8], s.name).toContain(beats);
      expect(s.pluck.length, s.name).toBe(beats); expect(s.roll?.length ?? beats, s.name).toBe(beats);
      expect(s.tune.split(' ').map(b => b.length), s.name).toEqual(s.chords.map(() => beats));
      expect(s.tune, s.name).toMatch(/^[0-9a-d.][0-9a-d. -]*$/);
    }
    expect(new Set(SONGS.map(s => s.name)).size).toBe(SONGS.length);
  });
  it('uses every tune, never the same one twice running, and the same one in every browser', () => {
    const heard = new Map<number, number>();
    let last = -1;
    for (let seed = 0; seed < 600; seed++) {
      const s = round(seed, LEVEL_ORDER[seed % LEVEL_ORDER.length]), n = songFor(s, last);
      expect(SONGS[n]).toBeDefined(); expect(n).not.toBe(last); expect(songFor(structuredClone(s), last)).toBe(n);
      heard.set(n, (heard.get(n) ?? 0) + 1); last = n;
    }
    for (let n = 0; n < SONGS.length; n++) expect(heard.get(n)).toBeGreaterThan(5);
  });
  it('speeds up steadily through the last 30 seconds, which are announced once', () => {
    const at = [31, 30, 20, 10, 0].map(t => halfBeatLength(0, rushOf(t)));
    for (let i = 1; i < at.length; i++) expect(at[i]).toBeLessThan(at[i - 1]);
    const s = round(1); let hurries = 0;
    while (s.phase !== 'over') { step(s, { a: IDLE }, STEP); for (const e of s.events) if (e.type === 'hurry') { hurries++; expect(s.timeLeft).toBeCloseTo(RULES.hurrySeconds, 1); } }
    expect(hurries).toBe(1);
  });
});
