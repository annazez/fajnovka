/**
 * Every number that the deck shows lives here, once.
 * A text in `src/i18n` refers to a number as `{key}` or `{key:format}`; a test fails if a text contains another number.
 * The stories of slide 7 are the one exception: their numbers are examples and live in `src/i18n/stories.ts`.
 *
 * kind
 *   fact      a public source gives the value
 *   estimate  the model of the team gives the value (`src/data/model.ts`; the manual explains it)
 *   example   an illustration in a mock-up
 */

type Kind = 'fact' | 'estimate' | 'example';

interface Entry {
  readonly value: number;
  readonly kind: Kind;
  /** Where the value comes from, in a form that a reader can check. */
  readonly source: string;
}

const entry = (value: number, kind: Kind, source: string): Entry => ({ value, kind, source });

export const numbers = {
  // Slide 2: the problem
  reportFrom: entry(
    2010,
    'fact',
    'First year of the two time series: the DPO annual report and the national traffic census',
  ),
  reportTo: entry(
    2025,
    'fact',
    'Last year of the two time series: the DPO annual report and the national traffic census',
  ),
  carTrafficGrowth: entry(
    38,
    'fact',
    'ŘSD, national traffic census 2010 and 2025: cars, vans and motorcycles on the same 116 counting sections in Ostrava (comparison by the team)',
  ),
  ridersLost: entry(14, 'fact', 'DPO annual reports: 106.3 million passengers in 2010, 91.2 million in 2025 (-14.2 %)'),
  yearlyDecline: entry(
    1,
    'fact',
    'DPO annual reports: -14.2 % in 15 years is about -1 % each year on average. The model uses this trend.',
  ),
  trendYears: entry(10, 'estimate', 'The horizon of the estimate, as long as the model of the team: ten years'),
  ridersLostNext: entry(
    10,
    'estimate',
    'The average decrease of 2010 to 2025 (about 1 % each year) for ten more years: 1 - 0.99^10 = 9.6 %',
  ),
  fareLoss: entry(
    50,
    'estimate',
    'About 10 % of the fare revenue of 2025 (CZK 492.7 million, DPO annual report 2025), in prices of 2025, CZK million',
  ),

  // Slide 4: evidence
  loyaltyYears: entry(40, 'fact', 'Belli et al. 2022, title of the meta-analysis'),

  // Slide 6: the business case. `src/data/model.ts` holds the model; a test compares these values with it.
  revenueTo: entry(2036, 'estimate', 'Last year of the ten-year model (2027 to 2036)'),
  revenueWithout: entry(
    246,
    'estimate',
    'Model: revenue of DPO from long-term passes in 2036 without the programme, CZK million',
  ),
  revenueWith: entry(
    266,
    'estimate',
    'Model, base scenario: revenue of DPO from long-term passes in 2036 with the programme, CZK million',
  ),
  revenueGain: entry(20, 'estimate', 'Model, base scenario: extra revenue from long-term passes in 2036, CZK million'),
  breakEvenYear: entry(
    2029,
    'estimate',
    'Model, base scenario: the first year in which the extra revenue (CZK 8.8 million) is higher than the yearly cost',
  ),
  programmeCost: entry(7.2, 'estimate', 'Yearly cost of the city-wide programme with depreciation, CZK million (7.18)'),
  compensationShare: entry(
    0.34,
    'estimate',
    'The yearly cost as a share of the compensation that the city pays to DPO (CZK 2 087 million, annual report 2025)',
  ),
  modelChapter: entry(8, 'fact', 'The chapter of the manual with the ten-year model'),

  // Charts of the manual
  costReturn: entry(95, 'estimate', 'Cost of one net passenger-year, win-back, CZK'),
  costKeep: entry(510, 'estimate', 'Cost of one net passenger-year, loyalty, CZK'),
  costAcquire: entry(2220, 'estimate', 'Cost of one net passenger-year, acquisition, CZK'),
} as const satisfies Record<string, Entry>;

export type NumberKey = keyof typeof numbers;
