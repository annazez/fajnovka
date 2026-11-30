/**
 * Makes the PDF of the deck in each language: public/deck/fajnovka-deck-<language>.pdf.
 *
 * Usage: pnpm run deck:pdf
 *
 * The PDF is the print form of the deck in Chromium: one page of 8 × 4.5 inches for each slide (see src/styles/print.css).
 * The deck shows the still picture that a person who asks for less motion sees.
 * The script also writes src/data/deck-pdf.json with the signature of the printed deck (see signature.ts).
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

import { chromium } from '@playwright/test';
import { build, preview } from 'astro';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

import { deckPdf } from '../src/data/site.ts';
import { locales, localePath } from '../src/i18n/locales.ts';
import { deckSignature } from './signature.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const PORT = 4396;

async function pagesOf(pdf: Uint8Array): Promise<number> {
  const task = getDocument({ data: new Uint8Array(pdf), useSystemFonts: true });
  const pages = (await task.promise).numPages;
  await task.destroy();
  return pages;
}

// `force` drops the stored content, so each change of a text reaches the build.
await build({ root, logLevel: 'warn', force: true });
const server = await preview({ root, logLevel: 'warn', server: { host: '127.0.0.1', port: PORT } });
const browser = await chromium.launch();
const record: Record<string, { pages: number; signature: string }> = {};

try {
  await mkdir(new URL('../public/deck/', import.meta.url), { recursive: true });

  for (const locale of locales) {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, reducedMotion: 'reduce' });
    await page.goto(`http://127.0.0.1:${PORT}${localePath(locale, '/')}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    // The first slide is complete when its script has placed the trams.
    await page.locator('#title .scene[data-scene="stage"].is-built').waitFor({ state: 'attached' });

    const signature = await deckSignature(page);
    const pdf = await page.pdf({ printBackground: true, preferCSSPageSize: true, tagged: true });
    const pages = await pagesOf(pdf);
    const file = `public${deckPdf(locale)}`;
    await writeFile(new URL(`../${file}`, import.meta.url), pdf);
    record[locale] = { pages, signature };
    console.log(`${file}: ${pages} pages, ${Math.round(pdf.length / 1024)} kB`);
    await page.close();
  }

  await writeFile(new URL('../src/data/deck-pdf.json', import.meta.url), `${JSON.stringify(record, null, 2)}\n`);
} finally {
  await browser.close();
  await server.stop();
}
