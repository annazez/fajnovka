import { describe, expect, test } from 'vitest';

import { passRevenue, tenYears } from '../../src/data/model.ts';
import { numbers } from '../../src/data/numbers.ts';
import { breakEvenYear, revenueByYear } from '../../src/lib/revenue.ts';
import { chapters } from './manual-content.ts';

describe('revenue from long-term passes', () => {
  const series = revenueByYear();
  const last = series.at(-1);

  test('the series runs from the last annual report to the last year of the model, without a gap', () => {
    expect(series.map(({ year }) => year)).toEqual(
      Array.from({ length: numbers.revenueTo.value - passRevenue.year + 1 }, (_, index) => passRevenue.year + index),
    );
  });

  test('before the programme starts, the two lines are the revenue of the annual report', () => {
    const start = tenYears.base[0]?.year ?? 0;
    for (const row of series.filter(({ year }) => year < start)) {
      expect(row).toEqual({ year: row.year, without: 272.3, with: 272.3 });
    }
    expect(series.filter(({ year }) => year < start)).toHaveLength(2);
  });

  test('with the programme, the revenue is never lower than without it', () => {
    for (const row of series) expect(row.with).toBeGreaterThanOrEqual(row.without);
  });

  test('the numbers of slide 6 are the numbers of the model', () => {
    expect(last?.year).toBe(numbers.revenueTo.value);
    expect(Math.round(last?.without ?? 0)).toBe(numbers.revenueWithout.value);
    expect(Math.round(last?.with ?? 0)).toBe(numbers.revenueWith.value);
    expect(Math.round((last?.with ?? 0) - (last?.without ?? 0))).toBe(numbers.revenueGain.value);
    expect(breakEvenYear(numbers.programmeCost.value)).toBe(numbers.breakEvenYear.value);
  });

  test('a cost that the extra revenue never reaches has no year', () => {
    expect(breakEvenYear(1000)).toBeUndefined();
  });

  test('the source line of slide 6 names the chapter with the model', () => {
    const chapter = chapters.en.find(({ name }) => name.endsWith('ten-years'));
    expect(chapter?.order).toBe(numbers.modelChapter.value);
  });
});
