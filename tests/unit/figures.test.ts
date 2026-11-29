import { describe, expect, test } from 'vitest';

import {
  budget,
  compensation,
  costs,
  passRevenue,
  passengersCarried,
  revenueWithout,
  scenarios,
  tenYears,
  trend,
} from '../../src/data/model.ts';
import { numbers } from '../../src/data/numbers.ts';
import { locales } from '../../src/i18n/locales.ts';
import {
  cumulativeBenefit,
  drawFigure,
  figureIds,
  isFigureId,
  paybackYear,
  regionBenefit,
  signed,
} from '../../src/lib/figures.ts';

const cases = locales.flatMap((locale) => figureIds.map((id) => [locale, id] as const));

describe('charts of the manual', () => {
  test.each(cases)('%s: the chart "%s" is one SVG picture with a description', (locale, id) => {
    const { svg } = drawFigure(id, locale);
    expect(svg).toMatch(/^<svg class="chart" viewBox="0 0 680 \d+" font-size="12" role="img" aria-label="[^"]{20,}">/);
    expect(svg.endsWith('</svg>')).toBe(true);
    expect(svg).not.toMatch(/NaN|undefined|Infinity/);
  });

  test.each(cases)('%s: each number in the chart "%s" stays inside the picture', (locale, id) => {
    const { svg } = drawFigure(id, locale);
    const height = Number(/viewBox="0 0 680 (\d+)"/.exec(svg)?.[1]);
    const positions = [...svg.matchAll(/<(?:text|circle)[^>]* (?:x|cx)="(-?[\d.]+)" (?:y|cy)="(-?[\d.]+)"/g)];
    expect(positions.length).toBeGreaterThan(0);
    for (const [, x, y] of positions) {
      expect(Number(x)).toBeGreaterThanOrEqual(0);
      expect(Number(x)).toBeLessThanOrEqual(680);
      expect(Number(y)).toBeGreaterThanOrEqual(0);
      expect(Number(y)).toBeLessThanOrEqual(height);
    }
  });

  test.each(locales)('%s: a chart over time has a table of its values', (locale) => {
    for (const id of ['passengers', 'revenue', 'passengers-extra', 'payback'] as const) {
      const { table } = drawFigure(id, locale);
      expect(table?.rows.length, id).toBeGreaterThanOrEqual(10);
      for (const row of table?.rows ?? []) expect(row.length, id).toBe(table?.head.length);
    }
  });

  test('the passenger chart shows the first and the last number of the annual reports', () => {
    const { svg } = drawFigure('passengers', 'en');
    const millions = (thousands = 0) => (thousands / 1000).toFixed(1);
    expect(svg).toContain(`>${millions(passengersCarried[0]?.[1])}</text>`);
    expect(svg).toContain(`>${millions(passengersCarried.at(-1)?.[1])}</text>`);
  });

  test('the deck gives the decrease of passengers that the annual reports give', () => {
    const [first, last] = [passengersCarried[0], passengersCarried.at(-1)];
    expect([first?.[0], last?.[0]]).toEqual([numbers.reportFrom.value, numbers.reportTo.value]);
    expect(Math.round((1 - (last?.[1] ?? 0) / (first?.[1] ?? 1)) * 100)).toBe(numbers.ridersLost.value);
  });

  test('the cost chart shows the costs of the deck', () => {
    const { svg } = drawFigure('levers', 'en');
    for (const key of ['costReturn', 'costKeep', 'costAcquire'] as const) {
      expect(svg).toContain(numbers[key].value.toLocaleString('en-GB'));
    }
  });

  test('isFigureId knows the names of the charts', () => {
    expect(isFigureId('payback')).toBe(true);
    expect(isFigureId('pie')).toBe(false);
  });
});

describe('ten-year model', () => {
  test('each scenario has the ten years from 2027', () => {
    for (const scenario of scenarios) {
      expect(tenYears[scenario].map(({ year }) => year)).toEqual([
        2027, 2028, 2029, 2030, 2031, 2032, 2033, 2034, 2035, 2036,
      ]);
    }
  });

  test('the years of payback are the years in the text of the manual', () => {
    expect(paybackYear('base')).toBe(2031);
    expect(paybackYear('better')).toBe(2029);
    expect(paybackYear('worse')).toBeUndefined();
  });

  test('the sums of ten years are the sums in the text of the manual', () => {
    const rounded = (scenario: (typeof scenarios)[number]) =>
      Object.fromEntries(Object.entries(regionBenefit(scenario)).map(([key, value]) => [key, Math.round(value)]));
    expect(rounded('worse')).toEqual({ city: -24, kodis: 21, partners: 34, cars: 72, total: 103 });
    expect(rounded('base')).toEqual({ city: 61, kodis: 42, partners: 34, cars: 162, total: 299 });
    expect(rounded('better')).toEqual({ city: 145, kodis: 74, partners: 34, cars: 257, total: 510 });
  });

  test('the cost of a year is the budget without the depreciation, and the pessimistic cost is 10 % higher', () => {
    const DEPRECIATION = 0.6;
    const total = Object.values(budget).reduce((sum, value) => sum + value, 0);
    expect(costs.operating.base / 1_000_000).toBeCloseTo(total - DEPRECIATION, 6);
    expect(costs.operating.better).toBe(costs.operating.base);
    expect(costs.operating.worse).toBeCloseTo(costs.operating.base * 1.1, 6);
  });

  test('a year with an investment costs more, and each other year costs the same', () => {
    const byYear = Object.fromEntries(tenYears.base.map(({ year, cost }) => [year, cost]));
    expect(byYear[2027]).toBe(costs.operating.base + costs.investment[2027]);
    expect(byYear[2031]).toBe(costs.operating.base + costs.investment[2031]);
    expect(byYear[2035]).toBe(costs.operating.base + costs.investment[2035]);
    expect(byYear[2028]).toBe(costs.operating.base);
    expect(byYear[2036]).toBe(costs.operating.base);
  });

  test('without the programme, the revenue stays for one year and then decreases by the trend', () => {
    expect(revenueWithout(passRevenue.year)).toBe(passRevenue.value);
    expect(revenueWithout(trend.from)).toBe(passRevenue.value);
    expect(revenueWithout(trend.from + 1)).toBeCloseTo(passRevenue.value * (1 - trend.decline), 6);
    expect(revenueWithout(2036) / 1_000_000).toBeCloseTo(246.3, 1);
    expect(tenYears.worse.map((row) => row.revenueWithout)).toEqual(tenYears.base.map((row) => row.revenueWithout));
  });

  test('the deck gives the cost, its share of the compensation and the trend of the model', () => {
    const total = Object.values(budget).reduce((sum, value) => sum + value, 0);
    expect(Math.round(total * 10) / 10).toBe(numbers.programmeCost.value);
    expect(Math.round(((total * 1_000_000) / compensation.value) * 10_000) / 100).toBe(numbers.compensationShare.value);
    expect(trend.decline * 100).toBe(numbers.yearlyDecline.value);
  });

  test('the cumulative benefit ends at the net benefit of ten years', () => {
    expect(cumulativeBenefit(tenYears.base).at(-1)).toBeCloseTo(regionBenefit('base').city, 6);
  });

  test('a signed number has a plus or a true minus sign', () => {
    expect(signed(18, 'en')).toBe('+18');
    expect(signed(-70, 'en')).toBe('\u221270');
    expect(signed(1234.5, 'cs')).toBe('+1\u00a0234,5');
  });
});
