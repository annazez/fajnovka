/**
 * The reel of slide 7: one story at a time, and the places of the next stories on the line with stops.
 * The script of the slide moves the reel. These functions say which story comes after a step and what the line shows.
 */
import type { Screen } from '../i18n/stories.ts';

/** How long one story stays on the slide, in milliseconds. A person reads a story of 150 letters in about six seconds. */
export const STORY_TIME = 6500;

/** The tab of the application that each kind of screen belongs to. */
export const TAB_OF = {
  offer: 'offers',
  event: 'events',
  ranking: 'community',
  gift: 'card',
} as const satisfies Record<Screen['kind'], string>;

/**
 * The story `step` places after `index` in a reel of `total` stories: 1 gives the next story, -1 the story before.
 * The reel goes round: after the last story comes the first, and before the first story comes the last.
 */
export function stepStory(index: number, total: number, step: number): number {
  return total > 0 ? (((index + step) % total) + total) % total : 0;
}

/** The stories that the line with stops shows: the current story first, then the next ones, at most `size`. */
export function stopsFrom(index: number, total: number, size: number): number[] {
  return Array.from({ length: Math.max(0, Math.min(size, total)) }, (_, offset) => (index + offset) % total);
}
