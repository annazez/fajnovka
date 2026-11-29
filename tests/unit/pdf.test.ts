import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import type { RefProxy } from 'pdfjs-dist/types/src/display/api.js';
import { describe, expect, test } from 'vitest';

import deckRecord from '../../src/data/deck-pdf.json' with { type: 'json' };
import record from '../../src/data/manual-pdf.json' with { type: 'json' };
import { manualPdf } from '../../src/data/manual.ts';
import { deckPdf } from '../../src/data/site.ts';
import { dictionaries } from '../../src/i18n/index.ts';
import { locales } from '../../src/i18n/locales.ts';
import { chapters } from './manual-content.ts';

/** A PDF has no spaces of its own between pieces of text, so the tests compare text without spaces. */
const dense = (text: string): string => text.replace(/\s+/g, '');

/** The names of the fonts of each piece of text in a PDF. */
async function fontsOf(file: string): Promise<Set<string>> {
  const data = new Uint8Array(readFileSync(join(process.cwd(), 'public', file)));
  const task = getDocument({ data, useSystemFonts: true, fontExtraProperties: true });
  const document = await task.promise;
  const fonts = new Set<string>();
  for (let number = 1; number <= document.numPages; number += 1) {
    const page = await document.getPage(number);
    // The operator list loads the fonts of the page.
    await page.getOperatorList();
    const { items } = await page.getTextContent();
    for (const item of items) {
      if (!('fontName' in item) || item.str.trim() === '') continue;
      const font = page.commonObjs.get(item.fontName) as { name?: string } | undefined;
      fonts.add(font?.name ?? `no name for ${item.fontName}`);
    }
  }
  await task.destroy();
  return fonts;
}

describe.each(locales)('PDF of the manual (%s)', (locale) => {
  const open = async () => {
    const data = new Uint8Array(readFileSync(join(process.cwd(), 'public', manualPdf(locale))));
    const task = getDocument({ data, useSystemFonts: true });
    return { task, document: await task.promise };
  };

  test('the file has a title, a language and the recorded number of pages', async () => {
    const { task, document } = await open();
    const { info } = await document.getMetadata();
    expect(info).toMatchObject({ Title: `Fajnovka · ${dictionaries[locale].manual.title}`, Language: locale });
    expect(document.numPages).toBe(record[locale].pages);
    await task.destroy();
  });

  test('the bookmarks list the contents and each chapter', async () => {
    const { task, document } = await open();
    const [cover] = await document.getOutline();
    const chaptersOf = (cover?.items ?? []) as { title: string }[];
    const titles = chaptersOf.map((item) => dense(item.title));
    expect(titles).toEqual(
      [dictionaries[locale].manual.contents, ...chapters[locale].map(({ title }) => title)].map(dense),
    );
    await task.destroy();
  });

  test('the contents give the page on which each chapter starts', async () => {
    const { task, document } = await open();
    const contents = await (await document.getPage(2)).getTextContent();
    const printed = dense(contents.items.map((item) => ('str' in item ? item.str : '')).join(''));
    const expected = await Promise.all(
      chapters[locale].map(async ({ name, order, title }) => {
        const [reference] = (await document.getDestination(name.replace(/^\d+-/, ''))) as [RefProxy];
        const start = (await document.getPageIndex(reference)) + 1;
        return dense(`${order}${title}${start}`);
      }),
    );
    expect(printed).toContain(expected.join(''));
    await task.destroy();
  });

  test('each letter comes from the font of the project', async () => {
    // The first PDF had Czech letters in a font of the system. The text of the PDF cannot show this fault.
    const fonts = await fontsOf(manualPdf(locale));
    expect(fonts.size).toBeGreaterThan(0);
    expect([...fonts].filter((name) => !name.includes('Montserrat'))).toEqual([]);
  });
});

/** The size of a page of the print form of the deck: 192 × 108 mm, in points. */
const DECK_PAGE = { width: (192 / 25.4) * 72, height: (108 / 25.4) * 72 };

describe.each(locales)('PDF of the deck (%s)', (locale) => {
  test('the file has a title, a language, and one page of 192 × 108 mm for each slide', async () => {
    const data = new Uint8Array(readFileSync(join(process.cwd(), 'public', deckPdf(locale))));
    const task = getDocument({ data, useSystemFonts: true });
    const document = await task.promise;
    const { info } = await document.getMetadata();
    expect(info).toMatchObject({ Title: dictionaries[locale].meta.title, Language: locale });
    expect(document.numPages).toBe(8);
    expect(document.numPages).toBe(deckRecord[locale].pages);
    for (let number = 1; number <= document.numPages; number += 1) {
      const [, , width = 0, height = 0] = (await document.getPage(number)).view;
      expect(width).toBeCloseTo(DECK_PAGE.width, 0);
      expect(height).toBeCloseTo(DECK_PAGE.height, 0);
    }
    await task.destroy();
  });

  test('each letter comes from the font of the project', async () => {
    const fonts = await fontsOf(deckPdf(locale));
    expect(fonts.size).toBeGreaterThan(0);
    expect([...fonts].filter((name) => !name.includes('Montserrat'))).toEqual([]);
  });
});
