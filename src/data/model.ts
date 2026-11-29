/**
 * Data behind the charts of the manual and the chart of slide 6.
 * Sources: DPO annual reports 2010–2025 (history) and the financial model of the team
 * (Finance Canvas, sheet 8 "10-year plan"; Monte Carlo simulation; budget of year 1).
 * The costs are those of version 2 of the manual (November 2026): the programme runs as a function of DPO.
 * Everything except `passengersCarried`, `passRevenue` and `compensation` is a rough estimate.
 */

/** Passengers carried by DPO in a year, in thousands. Source: DPO annual reports. */
export const passengersCarried: readonly (readonly [year: number, thousands: number])[] = [
  [2010, 106327],
  [2011, 101924],
  [2012, 96389],
  [2013, 93476],
  [2014, 91000],
  [2015, 88159],
  [2016, 88518],
  [2017, 91150],
  [2018, 97648],
  [2019, 96129],
  [2020, 76509],
  [2021, 78897],
  [2022, 90143],
  [2023, 90091],
  [2024, 89892],
  [2025, 91242],
];

/** Revenue of DPO from long-term passes in the last annual report, in CZK. Source: DPO annual report 2025 (272 256 thousand). */
export const passRevenue = { year: 2025, value: 272_300_000 } as const;

/** The compensation that the city pays to DPO for a year, in CZK. Source: DPO annual report 2025. */
export const compensation = { year: 2025, value: 2_087_000_000 } as const;

export const scenarios = ['worse', 'base', 'better'] as const;
export type Scenario = (typeof scenarios)[number];

/** One year of the ten-year model. Money is in CZK, prices of 2025. */
export interface ModelYear {
  year: number;
  /** People who ride in this year because of the programme. */
  extraPassengers: number;
  /** Revenue of DPO from long-term passes without the programme. */
  revenueWithout: number;
  /** Extra revenue of DPO because of the programme. */
  extraRevenue: number;
  /** Cost of the programme, with investment. */
  cost: number;
  /** Extra revenue of KODIS and the regional carriers. */
  kodis: number;
  /** Extra income of the reward partners. */
  partners: number;
  /** External costs of cars that the region saves. */
  externalities: number;
}

/** year, extra passengers, extra revenue, KODIS, partners, external costs of cars */
type Row = readonly [number, number, number, number, number, number];

/**
 * Without the programme, the revenue from long-term passes decreases by this share each year.
 * It is the average decrease of the passengers carried from 2010 to 2025, as a round number.
 * The first year with a decrease is the year after `from`.
 */
export const trend = { decline: 0.01, from: 2026 } as const;

/** Revenue of DPO from long-term passes in a year without the programme, in CZK. */
export const revenueWithout = (year: number): number =>
  passRevenue.value * (1 - trend.decline) ** Math.max(0, year - trend.from);

/**
 * The cost of the programme, in CZK.
 * operating: a year of operation without depreciation. The pessimistic scenario has a cost that is 10 % higher.
 * investment: the connection of the ODIS data and the set-up in the first year, and two renewals of the connection.
 */
export const costs = {
  operating: { worse: 7_238_000, base: 6_580_000, better: 6_580_000 },
  investment: { 2027: 2_500_000, 2031: 1_000_000, 2035: 1_000_000 },
} as const satisfies { operating: Record<Scenario, number>; investment: Record<number, number> };

const investmentIn = (year: number): number => (costs.investment as Record<number, number>)[year] ?? 0;

const rows: Record<Scenario, readonly Row[]> = {
  worse: [
    [2027, 448, 1075200, 490000, 2420600, 1932000],
    [2028, 954, 2588520, 1043000, 3458000, 4112400],
    [2029, 1327, 3841842, 1481550, 3458000, 5673540],
    [2030, 1623, 4837866, 1854318, 3458000, 6874509],
    [2031, 1855, 5622116, 2171170, 3458000, 7781933],
    [2032, 2036, 6232595, 2440494, 3458000, 8451183],
    [2033, 2174, 6700983, 2669420, 3458000, 8928191],
    [2034, 2278, 7053646, 2864007, 3458000, 9250980],
    [2035, 2354, 7312487, 3029406, 3458000, 9450949],
    [2036, 2407, 7495674, 3169995, 3458000, 9553960],
  ],
  base: [
    [2027, 922, 2464350, 980000, 2420600, 3627750],
    [2028, 2002, 5826562, 2086000, 3458000, 7837688],
    [2029, 2876, 8775028, 2963100, 3458000, 11232534],
    [2030, 3620, 11281224, 3708635, 3458000, 14118154],
    [2031, 4252, 13411490, 4342340, 3458000, 16570931],
    [2032, 4789, 15222217, 4880989, 3458000, 18655791],
    [2033, 5246, 16761334, 5338840, 3458000, 20427923],
    [2034, 5634, 18069584, 5728014, 3458000, 21934234],
    [2035, 5964, 19181597, 6058812, 3458000, 23214599],
    [2036, 6244, 20126807, 6339990, 3458000, 24302909],
  ],
  better: [
    [2027, 1488, 4075400, 1715000, 2420600, 5722500],
    [2028, 3243, 9595245, 3650500, 3458000, 12412275],
    [2029, 4673, 14419608, 5185425, 3458000, 17829934],
    [2030, 5889, 18520317, 6490111, 3458000, 22434944],
    [2031, 6922, 22005919, 7599095, 3458000, 26349202],
    [2032, 7800, 24968682, 8541730, 3458000, 29676322],
    [2033, 8547, 27487029, 9342971, 3458000, 32504374],
    [2034, 9181, 29627625, 10024025, 3458000, 34908218],
    [2035, 9721, 31447131, 10602921, 3458000, 36951485],
    [2036, 10179, 32993712, 11094983, 3458000, 38688262],
  ],
};

const toYear =
  (scenario: Scenario) =>
  ([year, extraPassengers, extraRevenue, kodis, partners, externalities]: Row): ModelYear => ({
    year,
    extraPassengers,
    revenueWithout: revenueWithout(year),
    extraRevenue,
    cost: costs.operating[scenario] + investmentIn(year),
    kodis,
    partners,
    externalities,
  });

export const tenYears: Record<Scenario, readonly ModelYear[]> = {
  worse: rows.worse.map(toYear('worse')),
  base: rows.base.map(toYear('base')),
  better: rows.better.map(toYear('better')),
};

/** A range of an estimate: 10th percentile, median, 90th percentile. */
export interface Range {
  low: number;
  mid: number;
  high: number;
}

/** Extra passengers a year because of the programme (Monte Carlo simulation and the register of assumptions). */
export const yearlyEffect = {
  acquired: { low: 280, mid: 410, high: 600 },
  kept: { low: 0, mid: 370, high: 735 },
  returned: { low: 360, mid: 540, high: 790 },
} as const satisfies Record<string, Range>;

/**
 * Budget of the programme by purpose, CZK million a year.
 * The shared costs have CZK 0.60 million of depreciation, so a year of operation costs CZK 6.58 million.
 */
export const budget = {
  acquisition: 3.01,
  shared: 2.73,
  loyalty: 1.27,
  winBack: 0.17,
} as const;
