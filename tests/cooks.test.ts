import { describe, expect, it } from 'vitest';
import { COOKS } from '../src/engine/rules';
import { COOK_NAMES, cookSvg, textures } from '../src/game/art';
import { Couch } from '../src/game/couch';

describe('cooks', () => {
  it('have a name of their own and a front and a back', () => {
    expect(COOK_NAMES).toHaveLength(COOKS); expect(new Set(COOK_NAMES).size).toBe(COOKS);
    expect(new Set(COOK_NAMES.flatMap((_, i) => [cookSvg(i), cookSvg(i, true)])).size).toBe(COOKS * 2);
    for (let i = 0; i < COOKS; i++) { expect(textures()[`cook${i}`]).toBeTruthy(); expect(textures()[`cook${i}back`]).toBeTruthy(); }
  });
  it('can all be reached on a shared screen, except those already taken', () => {
    const couch = new Couch();
    couch.join('left', COOKS - 1); couch.join('right', COOKS - 1);
    expect(couch.seats.map(s => s.cook)).toEqual([COOKS - 1, 0]);
    for (const by of [1, -1] as const) {
      const seen = new Set<number>();
      for (let i = 0; i < COOKS - 1; i++) { couch.turn('right', by); seen.add(couch.seats[1].cook); }
      expect([...seen].sort((a, b) => a - b)).toEqual(Array.from({ length: COOKS - 1 }, (_, i) => i));
    }
  });
});
