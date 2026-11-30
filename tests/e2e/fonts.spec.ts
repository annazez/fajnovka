import { type Page } from '@playwright/test';

import { expect, home, LOCALES, test } from './support.ts';

interface UsedFont {
  familyName: string;
  isCustomFont: boolean;
  glyphCount: number;
}

/**
 * The fonts that the browser really used for the text of the page, with a sample of the text of each wrong font.
 * The style of an element names a list of fonts, and the browser takes each letter from the first font that has it.
 * So the style cannot show this fault: only the browser knows which font drew a letter.
 */
async function wrongFonts(page: Page): Promise<string[]> {
  const client = await page.context().newCDPSession(page);
  await client.send('DOM.enable');
  await client.send('CSS.enable');
  const { root } = await client.send('DOM.getDocument', { depth: 0 });
  const { nodeIds } = await client.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: 'body *' });

  const wrong: string[] = [];
  let glyphs = 0;
  for (const nodeId of nodeIds) {
    const { fonts } = (await client.send('CSS.getPlatformFontsForNode', { nodeId })) as { fonts: UsedFont[] };
    for (const font of fonts) {
      glyphs += font.glyphCount;
      if (font.isCustomFont && font.familyName.startsWith('Montserrat')) continue;
      const { node } = await client.send('DOM.describeNode', { nodeId, depth: 1 });
      const sample = (node.children ?? [])
        .filter((child) => child.nodeType === 3)
        .map((child) => child.nodeValue.trim())
        .join(' ')
        .slice(0, 40);
      wrong.push(`${font.familyName}: ${font.glyphCount} letters in "${sample}"`);
    }
  }
  // A check that reads no letters finds no wrong letters.
  expect(glyphs).toBeGreaterThan(1000);
  return wrong;
}

test.describe('fonts', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Only Chromium tells which font drew each letter.');

  for (const locale of LOCALES) {
    for (const [name, path] of [
      ['deck', home(locale)],
      ['manual', `${home(locale)}manual/`],
    ] as const) {
      test(`each letter of the ${name} (${locale}) comes from the font of the project`, async ({ page }) => {
        await page.goto(path);
        await page.evaluate(() => document.fonts.ready);
        expect(await wrongFonts(page)).toEqual([]);
      });
    }
  }
});
