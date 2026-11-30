import { type Page } from '@playwright/test';

import { stories } from '../../src/i18n/stories.ts';
import { STORY_TIME } from '../../src/lib/stories.ts';
import { deck, expect, expectSlide, isPhone, openDeck, test } from './support.ts';

const story = (page: Page) => page.locator('#stories .story.is-shown');
const screen = (page: Page) => page.locator('#stories .app__view.is-shown');
const place = (page: Page) => page.locator('#stories .stories__line .is-current .is-shown');
const tab = (page: Page) => page.locator('#stories .app__tabs .is-current');
const list = (page: Page) => page.locator('#stories .stories__list');
const button = (page: Page, step: 'previous' | 'next') =>
  page.locator(`#stories [data-story-step="${step === 'next' ? 1 : -1}"]`);
/** A finger can touch a control of this size (AGENTS.md, design rule 10). */
const FINGER = 44;

/** The slide shows the story with this number of the reel, with its place on the line and its screen in the sketch. */
async function expectStory(page: Page, index: number): Promise<void> {
  const expected = stories[index];
  if (!expected) throw new Error(`The reel has no story ${index}.`);
  await expect(story(page)).toHaveCount(1);
  await expect(story(page)).toHaveAttribute('data-story', expected.id);
  await expect(story(page)).toBeVisible();
  await expect(screen(page)).toHaveCount(1);
  await expect(screen(page)).toHaveAttribute('data-story', expected.id);
  await expect(place(page)).toHaveText(expected.place);
  await expect(page.locator('#stories .app')).toHaveAttribute(
    'aria-label',
    (await screen(page).getAttribute('data-label')) ?? '',
  );
  await expect(tab(page)).toHaveAttribute('data-tab', (await screen(page).getAttribute('data-tab')) ?? '');
}

test.describe('stories of slide 7', () => {
  test('with motion, the next story comes after its time, with its place and its screen', async ({ page }) => {
    await page.clock.install();
    await openDeck(page, { slide: 7, motion: true });
    await expectStory(page, 0);

    await page.clock.runFor(STORY_TIME);
    await expectStory(page, 1);
    await page.clock.runFor(STORY_TIME);
    await expectStory(page, 2);
  });

  test('after the last story, the reel starts again with the first one', async ({ page }) => {
    await page.clock.install();
    await openDeck(page, { slide: 7, motion: true });
    await page.clock.runFor(STORY_TIME * stories.length);
    await expectStory(page, 0);
  });

  test('without motion, the slide keeps the first story: one still picture', async ({ page }) => {
    await page.clock.install();
    await openDeck(page, { slide: 7 });
    await page.clock.runFor(STORY_TIME * 3);
    await expectStory(page, 0);
  });

  test('the pause button stops the reel, and the play button starts it again', async ({ page }) => {
    await page.clock.install();
    await openDeck(page, { slide: 7, motion: true });
    await page.keyboard.press('p');
    await expect(deck(page)).toHaveAttribute('data-motion', 'paused');
    await page.clock.runFor(STORY_TIME * 2);
    await expectStory(page, 0);

    await page.keyboard.press('p');
    await page.clock.runFor(STORY_TIME);
    await expectStory(page, 1);
  });

  test('a new visit of the slide starts with the first story', async ({ page }) => {
    await page.clock.install();
    await openDeck(page, { slide: 7, motion: true });
    await page.clock.runFor(STORY_TIME * 2);
    await expectStory(page, 2);

    await page.keyboard.press('ArrowRight');
    await expectSlide(page, 8);
    await page.keyboard.press('ArrowLeft');
    await expectSlide(page, 7);
    await expectStory(page, 0);
  });

  test('the arrow key goes to the next slide while the reel runs', async ({ page }) => {
    await page.clock.install();
    await openDeck(page, { slide: 7, motion: true });
    await page.clock.runFor(STORY_TIME);
    await page.keyboard.press('ArrowRight');
    await expectSlide(page, 8);
  });

  test('without motion, the buttons step to the next story and to the one before, and the reel goes round', async ({
    page,
  }) => {
    await openDeck(page, { slide: 7 });
    await button(page, 'next').click();
    await expectStory(page, 1);
    await button(page, 'previous').click();
    await button(page, 'previous').click();
    await expectStory(page, stories.length - 1);
  });

  test('after a step, the reel waits until the play button starts it again', async ({ page }) => {
    await page.clock.install();
    await openDeck(page, { slide: 7, motion: true });
    await expect(list(page)).toHaveAttribute('aria-live', 'off');

    await button(page, 'next').click();
    await expectStory(page, 1);
    // Now a person chooses the story, so a screen reader reads it.
    await expect(list(page)).toHaveAttribute('aria-live', 'polite');
    await page.clock.runFor(STORY_TIME * 2);
    await expectStory(page, 1);

    await page.keyboard.press('p');
    await page.keyboard.press('p');
    await expect(deck(page)).toHaveAttribute('data-motion', 'running');
    await page.clock.runFor(STORY_TIME);
    await expectStory(page, 2);
  });

  test('a click on a button keeps the arrow keys for the slides', async ({ page }) => {
    await openDeck(page, { slide: 7 });
    await button(page, 'next').click();
    await expect(button(page, 'next')).not.toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expectSlide(page, 8);
  });

  test('the card, the frame of the screen and the line keep their size and place from story to story', async ({
    page,
  }) => {
    // The first reel changed the height of the frame with each screen, and the parts jumped.
    await openDeck(page, { slide: 7 });
    const parts = ['.stories__card', '.app__views', '.stories__line'].map((selector) =>
      page.locator(`#stories ${selector}`),
    );
    const measure = () =>
      Promise.all(
        parts.map((part) =>
          part.evaluate((node) => {
            const { x, y, width, height } = node.getBoundingClientRect();
            return { x, y, width, height };
          }),
        ),
      );
    const first = await measure();
    for (let step = 1; step <= 6; step += 1) {
      await button(page, 'next').click();
      await expectStory(page, step);
      expect(await measure()).toEqual(first);
    }
  });

  test('on a phone, a finger can touch each button', async ({ page }, info) => {
    test.skip(!isPhone(info), 'The phone layout has larger buttons.');
    await openDeck(page, { slide: 7 });
    for (const step of ['previous', 'next'] as const) {
      const box = await button(page, step).boundingBox();
      expect(box?.width, step).toBeGreaterThanOrEqual(FINGER);
      expect(box?.height, step).toBeGreaterThanOrEqual(FINGER);
    }
  });
});
