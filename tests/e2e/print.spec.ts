import { expect, test } from '@playwright/test';

import { deckSignature } from '../../scripts/signature.ts';
import record from '../../src/data/deck-pdf.json' with { type: 'json' };
import { SITE } from '../../src/data/site.ts';
import { qrCode } from '../../src/lib/qr.ts';
import { LOCALES, SLIDES, deck, home, isPhone, openDeck } from './support.ts';

/** 108 mm in CSS pixels: the height of one page of the print form. */
const PAGE_HEIGHT = (108 / 25.4) * 96;

test.describe('print form of the deck', () => {
  test('each slide is one page of the stage, in the white theme, without controls', async ({ page }) => {
    await openDeck(page, { slide: 4 });
    await page.emulateMedia({ media: 'print' });
    const slides = await page.locator('.slide').evaluateAll((list) =>
      list.map((slide) => {
        const { backgroundColor, opacity, visibility } = getComputedStyle(slide);
        return { height: slide.getBoundingClientRect().height, backgroundColor, opacity, visibility };
      }),
    );
    expect(slides).toHaveLength(SLIDES.length);
    for (const slide of slides) {
      expect(slide.height).toBeCloseTo(PAGE_HEIGHT, 0);
      expect(slide).toMatchObject({ backgroundColor: 'rgb(255, 255, 255)', opacity: '1', visibility: 'visible' });
    }
    await expect(page.locator('.controls')).toBeHidden();
    await expect(page.locator('.title__languages')).toBeHidden();
    // The last state: each element of each slide has entered.
    const waiting = await page
      .locator('.slide [data-in]')
      .evaluateAll((list) => list.filter((node) => getComputedStyle(node).opacity !== '1').length);
    expect(waiting).toBe(0);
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
