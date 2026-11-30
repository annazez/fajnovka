import { expect, test } from '@playwright/test';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

import { deckSignature } from '../../scripts/signature.ts';
import record from '../../src/data/deck-pdf.json' with { type: 'json' };
import { SITE } from '../../src/data/site.ts';
import { qrCode } from '../../src/lib/qr.ts';
import { centimetres, printInFirefox } from './firefox-print.ts';
import { LOCALES, SLIDES, deck, home, isPhone, openDeck } from './support.ts';

/** One page of the print form in CSS pixels: 8 × 4.5 inches. */
const PAGE = { width: 768, height: 432 };
const PIXELS_IN_INCH = 96;

test.describe('print form of the deck', () => {
  test('each slide is one page of the stage, in the white theme, without controls', async ({ page }) => {
    await openDeck(page, { slide: 4 });
    await page.emulateMedia({ media: 'print' });
    const slides = await page.locator('.slide').evaluateAll((list) =>
      list.map((slide) => {
        const { backgroundColor, opacity, visibility } = getComputedStyle(slide);
        const { width, height } = slide.getBoundingClientRect();
        return { width, height, backgroundColor, opacity, visibility };
      }),
    );
    expect(slides).toHaveLength(SLIDES.length);
    for (const slide of slides) {
      // A slide is exactly as large as its page, in each engine. A slide that is a part of a pixel higher starts a second page.
      expect(slide).toEqual({
        ...PAGE,
        backgroundColor: 'rgb(255, 255, 255)',
        opacity: '1',
        visibility: 'visible',
      });
    }
    // On paper, the card of slide 3 is a flat drawing: it has no shine, and it does not lean in space.
    const card = await page.locator('#product .card').evaluate((node) => {
      const { backgroundImage, transform } = getComputedStyle(node);
      return { backgroundImage, leansInSpace: transform.startsWith('matrix3d') };
    });
    expect(card).toEqual({ backgroundImage: 'none', leansInSpace: false });
    await expect(page.locator('.controls')).toBeHidden();
    await expect(page.locator('.title__languages')).toBeHidden();
    // The last state: each element of each slide has entered.
    const waiting = await page
      .locator('.slide [data-in]')
      .evaluateAll((list) => list.filter((node) => getComputedStyle(node).opacity !== '1').length);
    expect(waiting).toBe(0);
  });

  test('on paper, one large tram stands on the line of the first slide', async ({ page }) => {
    await openDeck(page);
    const tram = page.locator('#title .title__tram');
    // A screen has the moving trams of the scene, so it does not show this one.
    await expect(tram).toBeHidden();
    await page.emulateMedia({ media: 'print' });
    await expect(tram).toBeVisible();
    const [slide, icon] = await Promise.all([
      page.locator('#title').boundingBox(),
      tram.locator('.icon').boundingBox(),
    ]);
    if (!slide || !icon) throw new Error('The first slide or its tram has no box.');
    // One rem is 4 pixels on paper. The light line is at 88rem, the first stop ends at 35.25rem and the curve starts at 56rem.
    const rem = PAGE.width / 192;
    const track = (icon.y - slide.y + icon.height * 0.93) / rem;
    const left = (icon.x - slide.x + icon.width * 0.195) / rem;
    const right = (icon.x - slide.x + icon.width * 0.805) / rem;
    expect(track).toBeCloseTo(88, 1);
    expect(left).toBeGreaterThan(35.25);
    expect(right).toBeLessThan(56);
  });

  test('Firefox prints one page for each slide, and no empty page', async ({ baseURL }, info) => {
    test.skip(info.project.name !== 'firefox', '`pnpm run deck:pdf` prints in Chromium. WebKit has no print here.');
    // Each slide was once 0.4 pixels higher than its page in Firefox only, and an empty page came after each slide.
    const pdf = await printInFirefox(`${baseURL ?? ''}/`, {
      width: centimetres(PAGE.width / PIXELS_IN_INCH),
      height: centimetres(PAGE.height / PIXELS_IN_INCH),
      ready: "document.querySelector('.deck.is-live') !== null && document.fonts.status === 'loaded'",
    });
    const task = getDocument({ data: pdf, useSystemFonts: true });
    const document = await task.promise;
    expect(document.numPages).toBe(SLIDES.length);
    for (let number = 1; number <= document.numPages; number += 1) {
      const text = await (await document.getPage(number)).getTextContent();
      expect(text.items.length, `text on page ${number}`).toBeGreaterThan(0);
    }
    await task.destroy();
  });

  test('the print button opens the print dialog of the browser and keeps no focus', async ({ page }, info) => {
    test.skip(isPhone(info), 'A phone has no print button: the menu of the browser prints.');
    await page.addInitScript(() => {
      window.print = () => {
        document.documentElement.dataset.printed = 'yes';
      };
    });
    await openDeck(page, { slide: 3 });
    const button = page.locator('[data-action="print"]');
    await expect(button).toHaveAccessibleName('Print the slides');
    await button.click();
    await expect(page.locator('html')).toHaveAttribute('data-printed', 'yes');
    await expect(button).not.toBeFocused();
    await expect(deck(page)).toBeVisible();
  });

  for (const locale of LOCALES) {
    test(`the PDF of the deck is a print of the deck of today (${locale})`, async ({ page }, info) => {
      test.skip(info.project.name !== 'chromium', 'One engine is enough: the signature does not depend on the engine.');
      await openDeck(page, { locale });
      expect(
        await deckSignature(page),
        'The deck changed after the last print. Run `pnpm run deck:pdf`, then commit the PDF files and src/data/deck-pdf.json.',
      ).toBe(record[locale].signature);
    });

    test(`the QR code of the last slide opens the deck in its language (${locale})`, async ({ page }, info) => {
      await openDeck(page, { locale, slide: SLIDES.length });
      const code = page.locator('#ask .ask__qr');
      await expect(code.locator('path')).toHaveAttribute('d', qrCode(`${SITE}${home(locale)}`).path);
      await expect(code.locator('svg')).toHaveAttribute('aria-label', new RegExp(`: ${new URL(SITE).host}$`));
      // A phone already shows the site: it has no use for the code.
      if (isPhone(info)) await expect(code).toBeHidden();
      else await expect(code).toBeVisible();
    });
  }
});
