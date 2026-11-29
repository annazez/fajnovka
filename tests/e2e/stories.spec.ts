import { expect, test, type Page } from '@playwright/test';

import { stories } from '../../src/i18n/stories.ts';
import { STORY_TIME } from '../../src/lib/stories.ts';
import { deck, expectSlide, openDeck } from './support.ts';

const story = (page: Page) => page.locator('#stories .story:not([hidden])');
const screen = (page: Page) => page.locator('#stories .app__view:not([hidden])');
const place = (page: Page) => page.locator('#stories .stories__line .is-current');
const tab = (page: Page) => page.locator('#stories .app__tabs .is-current');

/** The slide shows the story with this number of the reel, with its place on the line and its screen in the sketch. */
async function expectStory(page: Page, index: number): Promise<void> {
  const expected = stories[index];
  if (!expected) throw new Error(`The reel has no story ${index}.`);
  await expect(story(page)).toHaveCount(1);
  await expect(story(page)).toHaveAttribute('data-story', expected.id);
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
});
