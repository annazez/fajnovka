import decodeQR from 'qr/decode.js';
import { describe, expect, test } from 'vitest';

import { SITE } from '../../src/data/site.ts';
import { QUIET_ZONE, qrCode, type QrCode } from '../../src/lib/qr.ts';

/** A run of dark modules in the path: its column, its row and its length. */
const runs = (path: string) =>
  [...path.matchAll(/M(\d+) (\d+)h(\d+)v1h-(\d+)z/g)].map(([, x, y, length, back]) => ({
    x: Number(x),
    y: Number(y),
    length: Number(length),
    back: Number(back),
  }));

/** The code as a picture, as a camera sees it: each module has `scale` pixels, dark modules are black. */
function picture({ size, path }: QrCode, scale = 6) {
  const width = size * scale;
  const data = new Uint8Array(width * width * 4).fill(255);
  for (const run of runs(path)) {
    for (let y = run.y * scale; y < (run.y + 1) * scale; y += 1) {
      for (let x = run.x * scale; x < (run.x + run.length) * scale; x += 1)
        data.fill(0, (y * width + x) * 4, (y * width + x) * 4 + 3);
    }
  }
  return { width, height: width, data };
}

describe('the QR code of slide 8', () => {
  test.each([`${SITE}/`, `${SITE}/cs/`])('a reader gets the address %s back from the code', (address) => {
    expect(decodeQR(picture(qrCode(address)))).toBe(address);
  });

  test('each run of the path is one row high and closes on its start', () => {
    const all = runs(qrCode(`${SITE}/`).path);
    expect(all.length).toBeGreaterThan(100);
    for (const run of all) expect(run.back).toBe(run.length);
  });

  test('the quiet zone around the code has no dark module', () => {
    const { size, path } = qrCode(`${SITE}/`);
    for (const run of runs(path)) {
      expect(run.y).toBeGreaterThanOrEqual(QUIET_ZONE);
      expect(run.y).toBeLessThan(size - QUIET_ZONE);
      expect(run.x).toBeGreaterThanOrEqual(QUIET_ZONE);
      expect(run.x + run.length).toBeLessThanOrEqual(size - QUIET_ZONE);
    }
  });
});
