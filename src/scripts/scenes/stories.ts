/**
 * Slide 7: the reel of stories. While motion runs, the next story comes after STORY_TIME, with its place on the line
 * and its screen in the sketch of the application. Without motion, the slide shows the first story: one still picture.
 * Each visit of the slide starts with the first story, as the print form does.
 */
import { STORY_TIME, nextStory, stopsFrom } from '../../lib/stories.ts';
import { scene } from '../deck/scene.ts';

/** A short rise of the new story and its screen: it shows the change. */
const ENTER: Keyframe[] = [
  { opacity: 0, transform: 'translateY(2rem)' },
  { opacity: 1, transform: 'none' },
];
const ENTER_TIME = 450;

scene('stories', (context) => {
  const all = <T extends Element>(selector: string): T[] => [...context.slide.querySelectorAll<T>(selector)];
  const items = all<HTMLElement>('.story');
  const views = all<HTMLElement>('.app__view');
  const stops = all<HTMLElement>('.stories__line li');
  const tabs = all<HTMLElement>('.app__tabs li');
  const app = context.slide.querySelector<HTMLElement>('.app');
  // The easing comes from tokens.css, the one home of the motion values.
  const easing = getComputedStyle(context.slide).getPropertyValue('--ease').trim() || 'ease-out';
  let index = 0;
  let timer: number | undefined;

  const show = (next: number, animate: boolean): void => {
    index = next;
    for (const [at, item] of items.entries()) item.hidden = at !== index;
    for (const [at, view] of views.entries()) view.hidden = at !== index;
    const view = views[index];
    for (const tab of tabs) tab.classList.toggle('is-current', tab.dataset.tab === view?.dataset.tab);
    if (app && view?.dataset.label) app.setAttribute('aria-label', view.dataset.label);
    for (const [slot, story] of stopsFrom(index, items.length, stops.length).entries()) {
      const stop = stops[slot];
      if (stop) stop.textContent = items[story]?.dataset.place ?? '';
    }
    if (!animate) return;
    for (const part of [items[index], view, ...stops]) {
      part?.animate(ENTER, { duration: ENTER_TIME, easing });
    }
  };

  const stop = (): void => {
    clearInterval(timer);
    timer = undefined;
  };

  const start = (): void => {
    stop();
    if (!context.running || items.length < 2) return;
    timer = window.setInterval(() => {
      show(nextStory(index, items.length), true);
    }, STORY_TIME);
  };

  return {
    enter() {
      show(0, false);
      start();
    },
    leave() {
      stop();
      show(0, false);
    },
    motion(running) {
      if (running) start();
      else stop();
    },
  };
});
