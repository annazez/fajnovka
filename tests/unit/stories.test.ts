import { describe, expect, test } from 'vitest';

import { dictionaries } from '../../src/i18n/index.ts';
import { stories } from '../../src/i18n/stories.ts';
import { STORY_TIME, TAB_OF, nextStory, stopsFrom } from '../../src/lib/stories.ts';

/** The stops that the line of slide 7 shows at one time (see 07-Stories.astro). */
const STOPS = 3;
/** A story fits the card in four lines on the stage, and on a phone. */
const LONGEST = { en: 160, cs: 160 } as const;

describe('the reel of slide 7', () => {
  test('after the last story comes the first one again', () => {
    expect(nextStory(0, 3)).toBe(1);
    expect(nextStory(2, 3)).toBe(0);
    expect(nextStory(0, 0)).toBe(0);
  });

  test('the line shows the current story first, then the next ones, and starts again after the last one', () => {
    expect(stopsFrom(0, 5, 3)).toEqual([0, 1, 2]);
    expect(stopsFrom(4, 5, 3)).toEqual([4, 0, 1]);
    expect(stopsFrom(0, 2, 3)).toEqual([0, 1]);
    expect(stopsFrom(0, 0, 3)).toEqual([]);
  });

  test('a story stays long enough to read it', () => {
    expect(STORY_TIME).toBeGreaterThanOrEqual(6000);
  });
});

describe('the stories of slide 7', () => {
  test('each story has its own name, its own person and its own text', () => {
    expect(stories.length).toBeGreaterThanOrEqual(30);
    for (const key of ['id', 'name', 'en', 'cs'] as const) {
      expect(new Set(stories.map((story) => story[key])).size, key).toBe(stories.length);
    }
  });

  test('a person has a first name and an age', () => {
    for (const { id, name, age } of stories) {
      expect(name, id).toMatch(/^\p{Lu}\p{Ll}+$/u);
      expect(age, id).toBeGreaterThanOrEqual(15);
      expect(age, id).toBeLessThanOrEqual(90);
    }
  });

  test('a story is short enough for the card, in each language', () => {
    for (const story of stories) {
      for (const locale of ['en', 'cs'] as const) {
        expect(story[locale].length, `${story.id} (${locale})`).toBeLessThanOrEqual(LONGEST[locale]);
      }
    }
  });

  test('each story names Fajnovka, Fajnappka or the fajnpoints: the programme is the reason of the story', () => {
    for (const story of stories) {
      expect(story.en, story.id).toMatch(/Fajnov|Fajnapp|fajnpoint/);
      expect(story.cs, story.id).toMatch(/Fajnov|Fajnapp|fajnbod/);
    }
  });

  test('the first story has an offer, because the still picture and the print form show it', () => {
    expect(stories[0]?.screen.kind).toBe('offer');
  });

  test('the sketch shows each kind of screen, each one with a tab, and values that a real offer can have', () => {
    for (const kind of Object.keys(TAB_OF)) {
      expect(stories.filter(({ screen }) => screen.kind === kind).length, kind).toBeGreaterThanOrEqual(3);
    }
    for (const { id, screen } of stories) {
      if (screen.kind === 'offer') expect(screen.percent, id).toBeGreaterThanOrEqual(5);
      if (screen.kind === 'offer') expect(screen.percent, id).toBeLessThanOrEqual(50);
      if (screen.kind === 'ranking') expect([1, 2, 3], id).toContain(screen.rank);
      if (screen.kind !== 'ranking') expect(screen.points, id).toBeGreaterThan(0);
    }
  });

  test('the line never shows the same place two times', () => {
    stories.forEach((_, index) => {
      const places = stopsFrom(index, stories.length, STOPS).map((at) => stories[at]?.place);
      expect(new Set(places).size, places.join(', ')).toBe(places.length);
    });
  });

  test('the slide says that the team imagines the stories, and that no place in them is a partner', () => {
    expect(dictionaries.en.stories.note).toMatch(/imagine/);
    expect(dictionaries.en.stories.note).toMatch(/partner/);
    expect(dictionaries.cs.stories.note).toMatch(/představujeme/);
    expect(dictionaries.cs.stories.note).toMatch(/partner/);
  });
});
