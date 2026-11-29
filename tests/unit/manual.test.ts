import { describe, expect, test } from 'vitest';

import { numbers } from '../../src/data/numbers.ts';
import { snapshot } from '../../src/data/occupancy.ts';
import { locales, type Locale } from '../../src/i18n/locales.ts';
import { figureIds, paybackYear } from '../../src/lib/figures.ts';
import { format, formatNumber, type Format } from '../../src/lib/format.ts';
import { shareOf } from '../../src/lib/occupancy.ts';
import { chapters, figures, links, shape } from './manual-content.ts';

const text = (locale: Locale): string => chapters[locale].map(({ body }) => body).join('\n');

describe('chapters of the manual', () => {
  test.each(locales)('%s: the order in the front matter follows the file names', (locale) => {
    const list = chapters[locale];
    expect(list.length).toBeGreaterThan(0);
    list.forEach((chapter, index) => {
      expect(chapter.order, chapter.name).toBe(index + 1);
      expect(chapter.name, chapter.name).toMatch(new RegExp(`^${String(index + 1).padStart(2, '0')}-[a-z-]+$`));
      expect(chapter.title.trim(), chapter.name).not.toBe('');
    });
  });

  test('each language has the same chapters', () => {
    const [first, ...rest] = locales.map((locale) => chapters[locale].map(({ name }) => name));
    for (const names of rest) expect(names).toEqual(first);
  });

  test('each chapter has the same blocks in each language', () => {
    for (const [index, english] of chapters.en.entries()) {
      expect(shape(chapters.cs[index]?.body ?? ''), english.name).toEqual(shape(english.body));
    }
  });

  test('each chapter has the same links in each language', () => {
    for (const [index, english] of chapters.en.entries()) {
      expect(links(chapters.cs[index]?.body ?? ''), english.name).toEqual(links(english.body));
    }
  });

  test.each(locales)('%s: the last chapter lists each link of the other chapters', (locale) => {
    const sources = new Set(links(chapters[locale].at(-1)?.body ?? ''));
    const missing = chapters[locale].slice(0, -1).flatMap(({ name, body }) =>
      links(body)
        .filter((link) => !sources.has(link))
        .map((link) => `${name}: ${link}`),
    );
    expect(missing).toEqual([]);
  });

  test.each(locales)('%s: each chart is in the manual one time', (locale) => {
    expect(figures(text(locale)).sort()).toEqual([...figureIds].sort());
  });

  test.each(locales)('%s: the text has no characters that the writer must not type', (locale) => {
    const source = text(locale);
    // The typeset function adds non-breaking spaces. The font has no arrows, subscripts or comparison signs.
    expect(source).not.toMatch(/[\u00a0\u202f→←↔≥≤₂]/);
    expect(source).not.toContain('embedded content');
    expect(source).not.toMatch(/^- \[[ x]\]/m);
  });
});

describe('numbers of the deck in the manual', () => {
  const shared: readonly (readonly [keyof typeof numbers, Format])[] = [
    ['carTrafficGrowth', 'percent'],
    ['ridersLost', 'percent'],
    ['programmeCost', 'mczk'],
    ['compensationShare', 'percent'],
    ['costReturn', 'czk'],
    ['costKeep', 'czk'],
    ['costAcquire', 'czk'],
  ];
  const plain = (value: string): string => value.replaceAll('\u00a0', ' ');

  test.each(locales)('%s: the manual gives each number with the same value as the deck', (locale) => {
    const source = plain(text(locale));
    const missing = shared
      .map(([key, kind]) => [key, plain(format(numbers[key].value, kind, locale))] as const)
      .filter(([, value]) => !source.includes(value))
      .map(([key, value]) => `${key}: ${value}`);
    expect(missing).toEqual([]);
  });

  test.each(locales)('%s: the manual gives the revenue and the payback of the model', (locale) => {
    const source = plain(text(locale));
    const million = (value: number): string => plain(format(value, 'mczk', locale));
    // Chapter 8 gives the revenue of the last year without the programme, and how much higher it is with the programme.
    expect(source).toContain(
      locale === 'en' ? `to ${million(numbers.revenueWithout.value)}` : `na ${numbers.revenueWithout.value} mil. Kč`,
    );
    expect(source).toContain(
      locale === 'en' ? `${million(numbers.revenueGain.value)} higher` : `o ${numbers.revenueGain.value} mil. Kč vyšší`,
    );
    expect(source).toContain(String(paybackYear('base')));
  });

  test.each(locales)('%s: the manual gives the share of the capacity of the stored reading', (locale) => {
    const share = plain(format(Math.round(shareOf(snapshot) * 100), 'percent', locale));
    expect(share).toMatch(/^12/);
    expect(plain(text(locale))).toContain(share);
  });

  test('the number formats are those that the test expects', () => {
    expect(formatNumber(258_764, 'en')).toBe('258,764');
    expect(formatNumber(258_764, 'cs').replaceAll('\u00a0', ' ')).toBe('258 764');
  });
});
