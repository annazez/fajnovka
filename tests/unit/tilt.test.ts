import { describe, expect, test } from 'vitest';

import { TILT_LIMIT, tilt } from '../../src/lib/tilt.ts';

const box = { left: 100, top: 200, width: 400, height: 250 };
const centre = { x: 300, y: 325 };

describe('tilt of the card', () => {
  test('a pointer in the centre of the box gives no lean', () => {
    expect(tilt(centre, box)).toEqual({ x: 0, y: 0 });
  });

  test('the card leans towards the pointer', () => {
    const right = tilt({ x: 400, y: centre.y }, box);
    expect(right.y).toBe(TILT_LIMIT.y / 2);
    expect(right.x).toBe(0);

    // A pointer above the centre turns the top edge away from the viewer.
    expect(tilt({ x: centre.x, y: 200 }, box).x).toBe(TILT_LIMIT.x);
    expect(tilt({ x: centre.x, y: 450 }, box).x).toBe(-TILT_LIMIT.x);
  });

  test('a pointer far from the box gives the limit, never more', () => {
    for (const pointer of [
      { x: -50_000, y: -50_000 },
      { x: 50_000, y: 50_000 },
      { x: Infinity, y: -Infinity },
    ]) {
      const lean = tilt(pointer, box);
      expect(Math.abs(lean.x)).toBe(TILT_LIMIT.x);
      expect(Math.abs(lean.y)).toBe(TILT_LIMIT.y);
    }
  });

  test('a box that is not a real area, or a position that is not a number, gives no lean', () => {
    // The first version divided by the width of the turned card: a card on its edge has no width.
    expect(tilt(centre, { ...box, width: 0, height: 0 })).toEqual({ x: 0, y: 0 });
    expect(tilt(centre, { ...box, width: -400, height: Infinity })).toEqual({ x: 0, y: 0 });
    expect(tilt({ x: Number.NaN, y: Number.NaN }, box)).toEqual({ x: 0, y: 0 });
    expect(tilt(centre, { ...box, left: Number.NaN, top: Infinity })).toEqual({ x: 0, y: 0 });
    // Half of the smallest number is zero, and the pointer at the edge then gives zero divided by zero.
    expect(tilt({ x: 0, y: 0 }, { left: 0, top: 0, width: 0, height: Number.MIN_VALUE })).toEqual({ x: 0, y: 0 });
    // The centre of a huge box far away is past the largest number, and the pointer there gives infinity minus infinity.
    expect(tilt({ x: Infinity, y: 5 }, { left: 1e308, top: 0, width: 1.7e308, height: 10 })).toEqual({ x: 0, y: 0 });
  });
});
