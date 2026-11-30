/**
 * Signatures of pages that the project stores as files: the manual as PDF, the first slide as a picture.
 * A script stores the signature of the page that it printed. A test compares it with the page of today,
 * so nobody can change a page and forget its file.
 */
import { createHash } from 'node:crypto';

import type { Page } from '@playwright/test';

/** The signature of the manual page: one hash of its text and of the shapes in its charts. */
export async function manualSignature(page: Page): Promise<string> {
  const content = await page.locator('main').evaluate((main) => {
    const copy = main.cloneNode(true) as HTMLElement;
    // The page numbers in the contents exist only in the PDF.
    for (const number of copy.querySelectorAll('[data-page-of]')) number.textContent = '';
    const text = copy.textContent.replace(/\s+/g, ' ').trim();
    const shapes = [...copy.querySelectorAll('.chart path')].map((path) => path.getAttribute('d')).join('|');
    return `${text}\n${shapes}`;
  });
  return createHash('sha256').update(content).digest('hex');
}

/**
 * The signature of the first slide: one hash of its text, its shapes and its colours.
 * The share picture is a screenshot of this slide (see share-image.ts). A test compares the signature with the slide of today.
 * The trams and passengers that the script adds are not in the signature, because they follow the live data.
 */
export async function titleSignature(page: Page): Promise<string> {
  const content = await page.locator('#title').evaluate((slide) => {
    // The code of a script is no text of the slide, as in the signature of the deck.
    const copy = slide.cloneNode(true) as HTMLElement;
    for (const script of copy.querySelectorAll('script')) script.remove();
    const text = copy.textContent.replace(/\s+/g, ' ').trim();
    const names = ['d', 'x', 'y', 'width', 'height', 'cx', 'cy', 'r'];
    const shapes = [...slide.querySelectorAll('svg path, svg rect, svg circle')]
      .map((shape) => names.map((name) => shape.getAttribute(name) ?? '').join(' '))
      .join('|');
    const { backgroundColor, color } = getComputedStyle(slide);
    return `${text}\n${shapes}\n${backgroundColor} ${color}`;
  });
  return createHash('sha256').update(content).digest('hex');
}

/**
 * The signature of the deck: one hash of the text and the shapes of all slides, as the print form shows them.
 * The controls and the speaker text are not in the print form, so they are not in the signature.
 * The code of a script in a slide is no text of the print form either. When it was in the signature, a change of the
 * code of the card on slide 3 made the PDF look old.
 * The trams and passengers of the first slide are not in it either: they follow the live data.
 */
export async function deckSignature(page: Page): Promise<string> {
  const content = await page.locator('.stage').evaluate((stage) => {
    const copy = stage.cloneNode(true) as HTMLElement;
    for (const part of copy.querySelectorAll('.controls, .control, .notes, script')) part.remove();
    const text = copy.textContent.replace(/\s+/g, ' ').trim();
    const names = ['d', 'x', 'y', 'width', 'height', 'cx', 'cy', 'r'];
    const shapes = [...copy.querySelectorAll('svg path, svg rect, svg circle')]
      .map((shape) => names.map((name) => shape.getAttribute(name) ?? '').join(' '))
      .join('|');
    return `${text}\n${shapes}`;
  });
  return createHash('sha256').update(content).digest('hex');
}
