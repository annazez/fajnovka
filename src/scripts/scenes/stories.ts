/**
 * Slide 7: the reel of stories. While motion runs, the next story comes after STORY_TIME, with its place on the line
 * and its screen in the sketch of the application. The two buttons of the card step to the story before or after it.
 * After a step, the reel waits, so a person reads at their own pace. The play button starts the reel again.
 * Without motion, the slide shows the first story: one still picture. Each visit of the slide starts with the first
 * story, and so does the print form.
 * The script only says which part shows. The styles of the slide make the change: the old part goes out, and then
 * the new part comes in at the same place.
 */
import { STORY_TIME, stepStory, stopsFrom } from '../../lib/stories.ts';
import { scene } from '../deck/scene.ts';

scene('stories', (context) => {
  const all = <T extends Element>(selector: string, root: ParentNode = context.slide): T[] => [
    ...root.querySelectorAll<T>(selector),
  ];
  const list = context.slide.querySelector<HTMLElement>('.stories__list');
  const app = context.slide.querySelector<HTMLElement>('.app');
  const items = all<HTMLElement>('.story');
  const views = all<HTMLElement>('.app__view');
  const tabs = all<HTMLElement>('.app__tabs li');
  // Each stop of the line has the names of all places. It shows one of them.
  const stops = all<HTMLElement>('.stories__line li').map((stop) => all<HTMLElement>('span', stop));
  let index = 0;
  let timer: number | undefined;

  const showOne = (parts: readonly HTMLElement[], at: number): void => {
    for (const [position, part] of parts.entries()) part.classList.toggle('is-shown', position === at);
  };

  const show = (next: number): void => {
    index = next;
    showOne(items, index);
    showOne(views, index);
    for (const [slot, story] of stopsFrom(index, items.length, stops.length).entries()) {
      showOne(stops[slot] ?? [], story);
    }
    const view = views[index];
    for (const tab of tabs) tab.classList.toggle('is-current', tab.dataset.tab === view?.dataset.tab);
    if (app && view?.dataset.label) app.setAttribute('aria-label', view.dataset.label);
  };

  /** A screen reader reads a new story when a person asks for it, not each few seconds while the reel runs. */
  const speak = (on: boolean): void => {
    list?.setAttribute('aria-live', on ? 'polite' : 'off');
  };

  const halt = (): void => {
    clearInterval(timer);
    timer = undefined;
  };

  const start = (): void => {
    halt();
    const runs = context.running && items.length > 1;
    speak(!runs);
    if (!runs) return;
    timer = window.setInterval(() => {
      show(stepStory(index, items.length, 1));
    }, STORY_TIME);
  };

  context.slide.addEventListener('click', (event) => {
    const button = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-story-step]') : null;
    const step = Number(button?.dataset.storyStep);
    if (!button || !Number.isInteger(step)) return;
    halt();
    speak(true);
    show(stepStory(index, items.length, step));
    // A mouse click must not keep focus, or Space presses the button again.
    if (event.detail > 0) button.blur();
  });

  // The print form starts at the first story, as the PDF of the deck does. It shows that story and the next two.
  addEventListener('beforeprint', () => {
    show(0);
  });

  return {
    enter() {
      speak(false);
      show(0);
      start();
    },
    leave() {
      halt();
      speak(false);
      show(0);
    },
    motion(running) {
      if (running) start();
      else {
        halt();
        speak(true);
      }
    },
  };
});
