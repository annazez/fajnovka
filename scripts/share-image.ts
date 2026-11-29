/**
 * Makes the picture that an app shows for a link to the site (Open Graph): public/share/fajnovka-<language>.png.
 *
 * Usage: pnpm run share:image
 *
 * The picture is a screenshot of the first slide in Chromium, 1200 × 630 pixels, without the language switch
 * and the control bar. It shows the still picture that a person who asks for less motion sees.
 * The script also writes src/data/share-image.json with the signature of the slide (see signature.ts).
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { chromium } from '@playwright/test';
import { build, preview } from 'astro';

import { SHARE } from '../src/data/site.ts';
import { locales, localePath } from '../src/i18n/locales.ts';
import { titleSignature } from './signature.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const PORT = 4397;
/** The parts of the page that a picture of the slide does not show. */
const CONTROLS = '.title__languages, .controls';
/** A picture of a few flat colours is small. A large file loads slowly in a chat app. */
const MAX_BYTES = 300 * 1024;

await build({ root, logLevel: 'warn', force: true });
const server = await preview({ root, logLevel: 'warn', server: { host: '127.0.0.1', port: PORT } });
const browser = await chromium.launch();
const record: Record<string, { signature: string }> = {};

try {
  await mkdir(new URL('../public/share/', import.meta.url), { recursive: true });

  for (const locale of locales) {
    const page = await browser.newPage({
      viewport: { width: SHARE.width, height: SHARE.height },
      deviceScaleFactor: 1,
      reducedMotion: 'reduce',
    });
    await page.goto(`http://127.0.0.1:${PORT}${localePath(locale, '/')}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    // The scene of the slide is complete when its script has placed the trams.
    await page.locator('#title .scene[data-scene="stage"].is-built').waitFor({ state: 'attached' });
    // The content policy of the page forbids a new style element. A property of an element is not a style element.
    await page.locator(CONTROLS).evaluateAll((nodes) => {
      for (const node of nodes) (node as HTMLElement).style.visibility = 'hidden';
    });

    const picture = await page.screenshot({ type: 'png' });
    if (picture.length > MAX_BYTES) {
      throw new Error(
        `The picture of the ${locale} slide has ${Math.round(picture.length / 1024)} kB. The limit is 300 kB.`,
      );
    }
    const file = `public${SHARE.path(locale)}`;
    await writeFile(new URL(`../${file}`, import.meta.url), picture);
    record[locale] = { signature: await titleSignature(page) };
    console.log(`${file}: ${Math.round(picture.length / 1024)} kB`);
    await page.close();
  }

  await writeFile(new URL('../src/data/share-image.json', import.meta.url), `${JSON.stringify(record, null, 2)}\n`);
} finally {
  await browser.close();
  await server.stop();
}
