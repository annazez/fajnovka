import { runInNewContext } from 'node:vm';

import { describe, expect, test } from 'vitest';

import { OPENING_SCRIPT } from '../../src/lib/opening.ts';

/** Runs the first script of a deck page with the address `hash`, and says what it did to the page. */
function open(hash: string): { classes: Set<string>; later: (() => void)[] } {
  const classes = new Set<string>();
  const later: (() => void)[] = [];
  const document = {
    documentElement: {
      classList: { add: (name: string) => classes.add(name), remove: (name: string) => classes.delete(name) },
    },
  };
  const setTimeout = (callback: () => void): number => later.push(callback);
  runInNewContext(OPENING_SCRIPT, { location: { hash }, document, setTimeout });
  return { classes, later };
}

describe('the first script of a deck page', () => {
  test('a link to a later slide hides the deck until the deck has opened that slide', () => {
    expect(open('#5').classes).toEqual(new Set(['is-opening']));
  });

  test('the first slide, and an address without a slide, change nothing', () => {
    for (const hash of ['', '#1', '#top']) expect(open(hash).classes.size, hash).toBe(0);
  });

  test('if the deck does not start, the page shows itself later', () => {
    const { classes, later } = open('#3');
    for (const callback of later) callback();
    expect(classes.size).toBe(0);
  });
});
