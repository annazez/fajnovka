import { describe, expect, test } from 'vitest';

import { add, isPageScript, LIMITS, mapOf, sharesOf, shortfalls, type Counts } from '../../scripts/coverage.ts';

describe('coverage of the page scripts (scripts/coverage.ts)', () => {
  test('a built script names its map in its last line, and another script names none', () => {
    expect(mapOf('const a = 1;\n//# sourceMappingURL=Deck.abc.js.map\n')).toBe('Deck.abc.js.map');
    expect(mapOf('const a = 1;\n//# sourceMappingURL=Deck.abc.js.map')).toBe('Deck.abc.js.map');
    // The first script of a deck page is inline text of the project. The build makes no map for it.
    expect(mapOf('if (Number.parseInt(location.hash.slice(1), 10) > 1) {}')).toBeUndefined();
    // A map that is not in the last line belongs to a text in the script, not to the script.
    expect(mapOf('const text = "//# sourceMappingURL=a.js.map";\nconst b = 2;')).toBeUndefined();
  });

  test.each([
    ['src/scripts/deck/deck.ts', true],
    ['src/scripts/manual.ts', true],
    ['src/slides/03-Product.astro', true],
    ['src/data/scene.ts', true],
    // The unit tests hold the pure code at 100 per cent, and a browser runs only a part of it.
    ['src/lib/tilt.ts', false],
    ['node_modules/astro/dist/runtime.js', false],
    ['../outside.ts', false],
  ])('%s is a page script: %s', (file, expected) => {
    expect(isPageScript(file)).toBe(expected);
  });

  const first: Counts = { s: { 0: 1, 1: 0, 2: 0 }, b: { 0: [1, 0], 1: [0, 0] }, f: { 0: 1, 1: 0 } };
  const second: Counts = { s: { 0: 2, 1: 0, 2: 3 }, b: { 0: [0, 0], 1: [0, 4] }, f: { 0: 0, 1: 5 } };

  test('the counts of two tests add up, key for key', () => {
    expect(add(undefined, first)).toBe(first);
    expect(add(first, second)).toEqual({
      s: { 0: 3, 1: 0, 2: 3 },
      b: { 0: [1, 0], 1: [0, 4] },
      f: { 0: 1, 1: 5 },
    });
  });

  test('a statement or an arm of a branch counts when one test ran it', () => {
    const shares = sharesOf([add(first, second)]);
    expect(shares.statements).toEqual({ ran: 2, all: 3, percent: (100 * 2) / 3 });
    expect(shares.branches).toEqual({ ran: 2, all: 4, percent: 50 });
    // Two files count together, statement for statement.
    expect(sharesOf([first, second]).statements).toEqual({ ran: 3, all: 6, percent: 50 });
  });

  test('a file without a branch has run all of its branches', () => {
    expect(sharesOf([{ s: { 0: 1 }, b: {}, f: {} }]).branches).toEqual({ ran: 0, all: 0, percent: 100 });
  });

  test('the limits are 90 per cent of the statements and 80 per cent of the branches', () => {
    expect(LIMITS).toEqual({ statements: 90, branches: 80 });
    const share = (percent: number) => ({ ran: percent, all: 100, percent });
    expect(shortfalls({ statements: share(90), branches: share(80) })).toEqual([]);
    expect(shortfalls({ statements: share(89.9), branches: share(79.9) })).toEqual([
      'The browser tests run 89.9 % of the statements of the page scripts. The limit is 90 %.',
      'The browser tests run 79.9 % of the branches of the page scripts. The limit is 80 %.',
    ]);
  });
});
