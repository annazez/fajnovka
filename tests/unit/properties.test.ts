/**
 * Property tests: each test states a rule for all inputs, and fast-check tries many inputs to break it.
 * If it finds a failing input, it makes the input as small as it can and shows it.
 * The tests are for the pure functions where a fault already happened once, or where a list of examples is too short.
 */
import fc from 'fast-check';
import { describe, expect, test } from 'vitest';

import { stepStory, stopsFrom } from '../../src/lib/stories.ts';
import { TILT_LIMIT, tilt } from '../../src/lib/tilt.ts';
import { keepLastWords, typeset } from '../../src/lib/typeset.ts';

const NBSP = ' ';
/** Any number, with the values that break arithmetic. */
const anyNumber = fc.oneof(fc.double(), fc.constantFrom(Number.NaN, Infinity, -Infinity, 0, -0));
const point = fc.record({ x: anyNumber, y: anyNumber });
const box = fc.record({ left: anyNumber, top: anyNumber, width: anyNumber, height: anyNumber });
/** Text of the kind that the dictionaries hold: words, numbers, units and signs. */
const text = fc
  .array(
    fc.constantFrom(
      'Bamberg',
      '2006',
      'CZK',
      '7.2',
      'million',
      'v',
      'a',
      'Ostravě',
      '12',
      '000',
      '50',
      '%',
      'mil.',
      'Kč',
      '−24',
      'riders.',
    ),
    {
      maxLength: 12,
    },
  )
  .map((parts) => parts.join(' '));

describe('properties of the pure functions', () => {
  test('no position of the pointer and no box can turn the card past its limit', () => {
    // The card on slide 3 once turned over: the lean grew with each frame. The limit holds for each input.
    fc.assert(
      fc.property(point, box, (pointer, area) => {
        const lean = tilt(pointer, area);
        return (
          Number.isFinite(lean.x) &&
          Number.isFinite(lean.y) &&
          Math.abs(lean.x) <= TILT_LIMIT.x &&
          Math.abs(lean.y) <= TILT_LIMIT.y
        );
      }),
    );
  });

  test('a step through the stories stays in the reel, and the step back returns to the same story', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 100 }),
        fc.nat(),
        fc.integer({ min: -250, max: 250 }),
        (total, at, step) => {
          const index = at % total;
          const next = stepStory(index, total, step);
          return Number.isInteger(next) && next >= 0 && next < total && stepStory(next, total, -step) === index;
        },
      ),
    );
  });

  test('the line shows the current story first, and no story two times', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 100 }), fc.nat(), fc.integer({ min: 0, max: 8 }), (total, at, size) => {
        const index = at % total;
        const stops = stopsFrom(index, total, size);
        expect(stops).toHaveLength(Math.min(size, total));
        if (stops.length > 0) expect(stops[0]).toBe(index);
        expect(new Set(stops).size).toBe(stops.length);
        expect(stops.every((stop) => stop >= 0 && stop < total)).toBe(true);
      }),
    );
  });

  test('the typography rules change only spaces, and a second run changes nothing more', () => {
    fc.assert(
      fc.property(text, fc.constantFrom('en' as const, 'cs' as const), (input, locale) => {
        const once = typeset(input, locale);
        expect(typeset(once, locale)).toBe(once);
        expect(once.replaceAll(NBSP, ' ')).toBe(input);
      }),
    );
  });

  test('a line of a title keeps its last two words together, and nothing else changes', () => {
    fc.assert(
      fc.property(text, (line) => {
        const kept = keepLastWords(line);
        expect(keepLastWords(kept)).toBe(kept);
        expect(kept.replaceAll(NBSP, ' ')).toBe(line);
        expect(kept.split(NBSP).length - line.split(NBSP).length).toBeLessThanOrEqual(1);
      }),
    );
  });
});
