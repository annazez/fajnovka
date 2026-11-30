/**
 * English texts: the language of the pitch.
 * `{key}` and `{key:format}` insert a number from `src/data/numbers.ts`. Do not type numbers here.
 * `notes` is the text that the speaker says. All notes together must fit in three minutes.
 */
/** Lines of a title. Each language can break a title into a different number of lines. */
const lines = (...items: string[]): readonly string[] => items;

export const en = {
  meta: {
    // The name of the browser tab: short, so that a tab among many shows it whole. The description explains the rest.
    title: 'Fajnovka',
    description:
      'Fajnovka is a proposal for a loyalty programme for public transport in Ostrava. Three-minute pitch, MSIC LabZero.',
  },
  ui: {
    deck: 'Fajnovka pitch',
    announce: 'Slide %n of %total: %title',
    controls: 'Slide controls',
    previous: 'Previous slide',
    next: 'Next slide',
    goTo: 'Go to slide %n',
    pause: 'Pause the animations',
    play: 'Play the animations',
    fullscreen: 'Full screen',
    print: 'Print the slides',
    exitFullscreen: 'Exit full screen',
    language: 'Language',
    manual: 'Read the full manual',
    notes: 'Speaker text',
  },
  title: {
    slogan: 'Ride well. Live Ostrava.',
    notes: 'Good afternoon. We are the Fajnovka team. Fajnovka is a loyalty programme for public transport in Ostrava.',
  },
  problem: {
    title: lines('The stop is near.', 'Still, the car wins.'),
    cars: 'car traffic since {reportFrom:year}',
    riders: 'public transport riders since {reportFrom:year}',
    // The two stars mark the strong part of the sentence: the slide shows the amount in the heavy weight.
    trend: 'About *{fareLoss:mczk}* a year less in fares after {trendYears} years',
    source:
      'ŘSD traffic census {reportFrom:year} and {reportTo:year} · DPO annual reports {reportFrom:year}–{reportTo:year} · estimate in prices of {reportTo:year}',
    notes:
      'Ostrava has good public transport, and the stop is near. Still, the car wins. Since {reportFrom:year}, car traffic has grown by {carTrafficGrowth:percent}, and public transport has lost {ridersLost:percent} of its riders. If this continues, DPO loses another {ridersLostNext:percent} of riders in {trendYears} years. That is about {fareLoss:mczk} a year in fares.',
  },
  product: {
    title: lines('Fajnovka is the answer.'),
    points: {
      card: 'ODISka with a new design',
      loyalty: 'Loyalty programme',
      points: 'Fajnpoints for using public transport',
      app: 'Experiences and events with Fajnappka',
    },
    notes:
      'Fajnovka is the answer. It gives the ODISka card a new design and makes it a loyalty programme. You collect fajnpoints for using public transport. In the Fajnappka application, you exchange them for experiences and events in the city.',
  },
  evidence: {
    title: lines('Why Fajnovka makes sense.'),
    items: {
      donors: {
        lead: 'Blood donors',
        text: 'give more often when the next medal is near.',
        source: 'Lacetera and Macis 2010',
      },
      movers: {
        lead: 'In Copenhagen and Stuttgart,',
        text: 'a free ticket worked for people who had just moved.',
        source: 'Thøgersen 2009, Bamberg 2006',
      },
      loyalty: {
        lead: '{loyaltyYears} years of loyalty programmes',
        text: 'show a positive effect. Banks and supermarkets rely on them.',
        source: 'Belli et al. 2022',
      },
    },
    notes:
      'Why does Fajnovka make sense? Blood donors give more often when the next medal is near. In Copenhagen and Stuttgart, a free ticket worked for people who had just moved. And {loyaltyYears} years of loyalty programmes show a positive effect. Banks and supermarkets rely on them.',
  },
  trust: {
    title: lines('People follow people they trust.'),
    items: {
      ambassadors: {
        lead: 'Ambassadors',
        text: 'ride too: athletes, actors and musicians of Ostrava.',
      },
      employers: {
        lead: 'Employers',
        text: 'give Fajnovka to their staff as a benefit.',
      },
      groups: {
        lead: 'Groups',
        text: 'collect fajnpoints together: families, friends, colleagues.',
      },
    },
    notes:
      'People follow people they trust. Ambassadors are well-known people of Ostrava who ride too. They make public transport visible and trusted. Employers give Fajnovka as a benefit, so colleagues ride together. And groups of family, friends or colleagues collect fajnpoints together.',
  },
  business: {
    title: lines('Stop the leak.', 'Win new riders.'),
    axis: 'Pass revenue, CZK million a year, estimate',
    with: 'With Fajnovka',
    without: 'Without Fajnovka',
    gain: { value: '+{revenueGain:short}', unit: 'a year', text: 'more pass revenue in {revenueTo:year}' },
    summary:
      'Line chart of the pass revenue of DPO from {reportTo:year} to {revenueTo:year}. Without Fajnovka, it falls to {revenueWithout} million crowns a year. With Fajnovka, it stays at {revenueWith} million.',
    breakEven: { value: '{breakEvenYear:year}', text: 'from this year, Fajnovka earns more than it costs' },
    cost: {
      value: '{programmeCost:short}',
      unit: 'a year',
      text: '{compensationShare:percent} of what the city pays DPO',
    },
    source: 'DPO annual report {reportTo:year}',
    notes:
      'On the trend since {reportFrom:year}, DPO loses about {yearlyDecline:percent} of its riders a year, and the revenue with them. With Fajnovka, the pass revenue stays near the level of today: in {revenueTo:year}, it is {revenueGain:mczk} a year higher than without it. The programme costs {compensationShare:percent} of what the city already pays DPO, and from {breakEvenYear:year} it earns more than it costs.',
  },
  stories: {
    title: lines('How we see Fajnovka', 'in a few years.'),
    note: 'Stories we imagine happening with Fajnovka.',
    list: 'Stories of riders',
    previous: 'Previous story',
    next: 'Next story',
    app: {
      name: 'Fajnappka',
      label: 'Sketch of the Fajnappka application',
      points: 'fajnpoints',
      use: 'Use',
      trip: 'for the trip there',
      plan: 'Plan the trip',
      group: 'in your group this month',
      gift: 'as a gift',
      accept: 'Accept',
      tabs: { card: 'My Fajnovka', offers: 'Offers', events: 'Events', community: 'Community' },
    },
    notes:
      'This is how we see Fajnovka in a few years. Michael takes his children to Landek, because Fajnappka offers him a discount for his fajnpoints. Ema saves money on Colours of Ostrava. An office competes over who rides the most. Fajnappka shows people what happens in Ostrava, and public transport takes them there.',
  },
  ask: {
    title: lines('Stop investing in cars.', 'Start investing in riders.'),
    address: 'The deck and the full manual',
    notes:
      'So stop investing in cars, and start investing in riders. Fajnovka costs {programmeCost:mczk} a year, and from {breakEvenYear:year} it earns more than it costs. Thank you.',
  },
  manual: {
    title: 'The full manual',
    lead: 'A loyalty programme for public transport in Ostrava: customers, rewards, evidence, financing, the pilot and sources.',
    description:
      'The full manual of Fajnovka, a proposal for a loyalty programme for public transport in Ostrava: customers, rewards, evidence, business model, pilot and sources.',
    contents: 'Contents',
    download: 'Download as PDF',
    pitch: 'Back to the pitch',
    table: 'Table: %title. Scroll sideways to see all columns.',
    figure: 'Figure: %title. Scroll sideways to see the full chart.',
    chart: {
      kinds: { line: 'Line chart', bars: 'Bar chart', ranges: 'Range chart' },
      line: '%name: from %from in %start to %to in %end',
      bar: '%name: %value',
      range: '%name: %mid, in a range from %low to %high',
      year: 'Year',
      total: 'Total',
      pandemic: 'pandemic',
      units: {
        passengers: 'million passengers',
        people: 'people a year',
        extra: 'extra passengers',
        mczk: 'CZK million',
      },
      scenarios: { worse: 'Pessimistic', base: 'Base', better: 'Optimistic' },
      revenue: { with: 'With Fajnovka', without: 'Without Fajnovka' },
      budget: { shared: 'Shared costs' },
      levers: {
        return: 'Win back a former rider',
        keep: 'Keep a regular rider',
        acquire: 'Win a new rider from a car',
      },
      region: {
        city: 'DPO and the city',
        kodis: 'KODIS',
        partners: 'Partners',
        cars: 'Saved external costs of cars',
      },
    },
  },
} as const;
