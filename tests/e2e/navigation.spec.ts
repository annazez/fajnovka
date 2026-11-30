import { expect, test } from '@playwright/test';

import { active, deck, expectSlide, isPhone, openDeck, SLIDES } from './support.ts';

test.describe('navigation', () => {
  test('the first slide is visible before any input, the others are inert', async ({ page }) => {
    await openDeck(page);
    await expect(page.locator('[data-slide]')).toHaveCount(SLIDES.length);
    await expect(page.locator('[data-slide]:not([inert])')).toHaveCount(1);
    await expect(page.locator('#problem')).toBeHidden();
  });

  test('keys of a keyboard and of a clicker move through the deck', async ({ page }, info) => {
    test.skip(isPhone(info), 'In the flow layout the vertical keys scroll first; see the next test.');
    await openDeck(page);
    const steps: [string, number][] = [
      ['ArrowRight', 2],
      ['PageDown', 3],
      ['Space', 4],
      ['Enter', 5],
      ['ArrowDown', 6],
      ['ArrowLeft', 5],
      ['PageUp', 4],
      ['Backspace', 3],
      ['ArrowUp', 2],
      ['End', 8],
      ['ArrowRight', 8],
      ['Home', 1],
      ['ArrowLeft', 1],
      ['7', 7],
    ];
    for (const [key, slide] of steps) {
      await page.keyboard.press(key);
      await expectSlide(page, slide);
    }
  });

  test('in the flow layout, the vertical keys scroll a long slide before they change it', async ({ page }) => {
    // A window that is too low for the chart and the two facts of slide 6.
    await page.setViewportSize({ width: 390, height: 520 });
    await openDeck(page, { slide: 6 });
    const position = (): Promise<number> => active(page).evaluate((slide) => slide.scrollTop);
    expect(await position()).toBe(0);

    await page.keyboard.press('ArrowDown');
    await expect.poll(position).toBeGreaterThan(0);
    await expectSlide(page, 6);

    // The horizontal keys never scroll.
    await page.keyboard.press('ArrowRight');
    await expectSlide(page, 7);
    await page.keyboard.press('ArrowLeft');
    await expectSlide(page, 6);

    // At the end of the slide, the same key moves on.
    for (let press = 0; press < 12 && (await active(page).getAttribute('id')) === 'business'; press += 1) {
      await page.keyboard.press('ArrowDown');
      await page.waitForTimeout(450);
    }
    await expectSlide(page, 7);
  });

  test('a slide number in the address opens that slide', async ({ page }) => {
    await openDeck(page, { slide: 4 });
    await expect(active(page)).toHaveAttribute('id', 'evidence');
    await page.evaluate(() => {
      location.hash = '#3';
    });
    await expectSlide(page, 3);
  });

  test('a link to a later slide opens it at once, without a fade from the first slide', async ({ page }) => {
    // The page reports each transition of a slide, of the colours of the deck and of the bar, from its first moment.
    await page.addInitScript(() => {
      const runs: string[] = [];
      Object.assign(window, { runs });
      addEventListener(
        'transitionrun',
        (event) => {
          const target = event.target instanceof Element ? event.target : null;
          // A transition of the bar of a phone is a transition of its `::before` part: the event comes from the bar.
          if (target?.matches('.deck, .slide, .controls__bar')) runs.push(`${target.className}: ${event.propertyName}`);
        },
        true,
      );
    });
    await openDeck(page, { slide: 5, motion: true });
    await expect(page.locator('html')).not.toHaveClass(/is-opening/);
    await page.waitForTimeout(1000);
    expect(await page.evaluate(() => (window as unknown as { runs: string[] }).runs)).toEqual([]);
  });

  test('on a phone, the bar has the colour of the page in the middle of a change of slide', async ({ page }, info) => {
    test.skip(!isPhone(info), 'The stage has no bar with a colour.');
    // The bar once took the colour of the next slide at once, while the page changed slowly. A person saw two colours.
    await openDeck(page, { slide: 2, motion: true });
    const colours = await page.evaluate(() => {
      const deck = document.querySelector('.deck');
      const bar = document.querySelector('.controls__bar');
      if (!deck || !bar) throw new Error('The deck has no bar.');
      const read = (): { page: string; bar: string } => ({
        page: getComputedStyle(deck).backgroundColor,
        bar: getComputedStyle(bar, '::before').backgroundColor,
      });
      document.querySelector<HTMLElement>('[data-action="next"]')?.click();
      // The first read starts the transitions. Then all of them stop at the same moment in the middle of the change.
      const start = read();
      const transitions = document.getAnimations().filter((animation) => animation instanceof CSSTransition);
      for (const transition of transitions) {
        transition.pause();
        transition.currentTime = 300;
      }
      const middle = read();
      for (const transition of transitions) transition.finish();
      return { start, middle, end: read() };
    });
    await expectSlide(page, 3);
    expect(colours.start.bar).toBe(colours.start.page);
    expect(colours.middle.bar).toBe(colours.middle.page);
    expect(colours.end.bar).toBe(colours.end.page);
    // The middle is a moment of the change: its colour is not the colour of slide 2 and not the colour of slide 3.
    expect(colours.middle.page).not.toBe(colours.start.page);
    expect(colours.middle.page).not.toBe(colours.end.page);
  });

  test('if the script of the deck does not start, a link to a later slide still shows the page', async ({ page }) => {
    await page.route('**/_astro/Deck.astro*', (route) => route.abort());
    await page.goto('/#5');
    await expect(page.locator('html')).toHaveClass(/is-opening/);
    await expect(deck(page)).toHaveCSS('opacity', '1', { timeout: 5000 });
    await expect(page.locator('html')).not.toHaveClass(/is-opening/);
  });

  test('the route shows the position and each stop opens its slide', async ({ page }, info) => {
    test.skip(isPhone(info), 'On a phone the route shows progress only.');
    await openDeck(page);
    await page.locator('[data-stop="4"]').click();
    await expectSlide(page, 5);
    await expect(page.locator('[data-stop="4"]')).toHaveAttribute('aria-current', 'step');
    await expect(page.locator('[data-stop][data-passed]')).toHaveCount(4);
    await expect(page.locator('[data-stop][aria-current]')).toHaveCount(1);
    expect(await deck(page).evaluate((node) => node.style.getPropertyValue('--progress'))).toBe(
      String(4 / (SLIDES.length - 1)),
    );
  });

  test('the next and previous controls work with a pointer', async ({ page }, info) => {
    await openDeck(page);
    const next = page.locator('[data-action="next"]');
    const previous = page.locator('[data-action="previous"]');
    if (isPhone(info)) {
      await next.tap();
      await expectSlide(page, 2);
      await previous.tap();
    } else {
      await next.click({ position: { x: 20, y: 300 } });
      await expectSlide(page, 2);
      await previous.click({ position: { x: 20, y: 300 } });
    }
    await expectSlide(page, 1);
  });

  test('Space moves on after a mouse click on a control', async ({ page }, info) => {
    test.skip(isPhone(info), 'A phone has no keyboard.');
    await openDeck(page);
    await page.locator('[data-stop="2"]').click();
    await expectSlide(page, 3);
    await page.keyboard.press('Space');
    await expectSlide(page, 4);
  });

  test('a swipe changes the slide on a touch screen', async ({ page }, info) => {
    test.skip(!isPhone(info), 'Swipe needs a touch screen.');
    await openDeck(page);
    const swipe = async (fromX: number, toX: number): Promise<void> => {
      await page.evaluate(
        ([from, to]) => {
          const target = document.querySelector('[data-deck]');
          const fire = (type: string, x: number): void => {
            target?.dispatchEvent(
              new PointerEvent(type, { pointerType: 'touch', clientX: x, clientY: 300, bubbles: true }),
            );
          };
          fire('pointerdown', from ?? 0);
          fire('pointerup', to ?? 0);
        },
        [fromX, toX],
      );
    };
    await swipe(320, 60);
    await expectSlide(page, 2);
    await swipe(60, 320);
    await expectSlide(page, 1);
    // The browser leaves a move to the side to the script. Without this rule, a real finger never ends a swipe.
    await expect(deck(page)).toHaveCSS('touch-action', /^pan-y pinch-zoom$|^pinch-zoom pan-y$/);
  });

  test('a swipe of a real finger changes the slide, and a move up or down does not', async ({ page }, info) => {
    test.skip(info.project.name !== 'phone-chromium', 'Only Chromium can send a touch through the input of a browser.');
    // The test above makes its pointer events itself, so it passed while no swipe worked on a real phone:
    // the browser took each touch for a scroll and never told the script that the finger went up.
    await openDeck(page, { slide: 2 });
    const session = await page.context().newCDPSession(page);
    const drag = async (from: { x: number; y: number }, to: { x: number; y: number }): Promise<void> => {
      const steps = 12;
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
      for (let step = 1; step <= steps; step += 1) {
        const point = {
          x: from.x + ((to.x - from.x) * step) / steps,
          y: from.y + ((to.y - from.y) * step) / steps,
        };
        await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point] });
        await page.waitForTimeout(16);
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    };
    await drag({ x: 320, y: 400 }, { x: 80, y: 412 });
    await expectSlide(page, 3);
    await drag({ x: 80, y: 400 }, { x: 320, y: 388 });
    await expectSlide(page, 2);
    await drag({ x: 200, y: 500 }, { x: 212, y: 260 });
    await page.waitForTimeout(300);
    await expectSlide(page, 2);
  });

  test('a screen reader hears the number and the title of the new slide', async ({ page }) => {
    await openDeck(page);
    await page.keyboard.press('ArrowRight');
    await expect(page.locator('[data-announce]')).toHaveText('Slide 2 of 8: The stop is near. Still, the car wins.');
  });
});
