/**
 * The revenue of DPO from long-term passes in the base scenario, with the programme and without it.
 * Slide 6 draws these two lines. The data comes from the ten-year model, so the slide and the manual cannot differ.
 */
import { passRevenue, tenYears } from '../data/model.ts';
import { need } from './need.ts';

const MILLION = 1_000_000;

export interface RevenueYear {
  year: number;
  /** CZK million a year without the programme. */
  without: number;
  /** CZK million a year with the programme. */
  with: number;
}

/** One entry for each year, from the last annual report to the last year of the model. */
export function revenueByYear(): RevenueYear[] {
  const model = tenYears.base;
  const start = need(model[0], 'The first year of the model').year;
  const known = passRevenue.value / MILLION;
  // The programme starts in the first year of the model. Before it, the two lines are the revenue of the annual report.
  const before = Array.from({ length: start - passRevenue.year }, (_, index) => ({
    year: passRevenue.year + index,
    without: known,
    with: known,
  }));
  return [
    ...before,
    ...model.map((row) => ({
      year: row.year,
      without: row.revenueWithout / MILLION,
      with: (row.revenueWithout + row.extraRevenue) / MILLION,
    })),
  ];
}

/** The first year in which the extra revenue is higher than the yearly cost (CZK million), if the model has one. */
export function breakEvenYear(yearlyCost: number): number | undefined {
  return tenYears.base.find((row) => row.extraRevenue / MILLION > yearlyCost)?.year;
}
