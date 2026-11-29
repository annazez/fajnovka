/**
 * The stories of slide 7: how the team sees Fajnovka in a few years.
 *
 * The people are inventions. The places and events are real, and none of them is a partner of the programme yet:
 * the slide says so. A story is an example as a whole, so its numbers live here and not in `src/data/numbers.ts`.
 *
 * Write a story as a person tells it to a friend: one moment, one place, and what Fajnovka or Fajnappka changed.
 * The first stories are the ones that a still picture and the print form show.
 */

/** What the sketch of the application shows with a story. */
export type Screen =
  /** A discount at the place, in per cent, for a price in fajnpoints. */
  | { kind: 'offer'; percent: number; points: number }
  /** An event: the trip there by public transport gives extra fajnpoints. */
  | { kind: 'event'; points: number }
  /** A ranking of a group for this month, with the place of the person in it. */
  | { kind: 'ranking'; rank: number }
  /** Fajnpoints that a member gets as a gift. */
  | { kind: 'gift'; points: number };

export interface Story {
  /** A short name of the story, for the code and the tests. */
  id: string;
  /** First name: common in Czech, and easy to say in English. */
  name: string;
  age: number;
  /** The place or the event, as the line with stops names it. `placeCs` only if the Czech name is different. */
  place: string;
  placeCs?: string;
  screen: Screen;
  en: string;
  cs: string;
}

export const stories: readonly Story[] = [
  {
    id: 'landek-family',
    name: 'Michael',
    age: 38,
    place: 'Landek Park',
    screen: { kind: 'offer', percent: 15, points: 150 },
    en: 'We took the kids to Landek today and it was great! Fajnappka showed me 15% off for my fajnpoints, so the whole family went down into the mine.',
    cs: 'S dětmi jsme dnes byli na Landeku a bylo to fakt super! Ve Fajnappce se mi objevila sleva 15 % za fajnbody, tak jsme s celou rodinou sfárali do dolu.',
  },
  {
    id: 'colours-pass',
    name: 'Anna',
    age: 19,
    place: 'Colours of Ostrava',
    screen: { kind: 'offer', percent: 20, points: 800 },
    en: 'Four days at Colours with my best friend. Fajnovka saved me a thousand crowns on the pass, and the night tram took us home each time.',
    cs: 'Čtyři dny na Colours s nejlepší kamarádkou. Díky Fajnovce jsem na vstupence ušetřila tisícovku a domů nás pokaždé odvezla noční tramvaj.',
  },
  {
    id: 'arena-concert',
    name: 'Jakub',
    age: 44,
    place: 'Ostravar Aréna',
    screen: { kind: 'event', points: 40 },
    en: 'I went to a concert at Ostravar Aréna. Without Fajnappka, I would not even know about it. And the ride there gave me fajnpoints for the next one.',
    cs: 'Vyrazil jsem na koncert do Ostravar Arény. Bez Fajnappky bych o něm vůbec nevěděl. A za cestu tam mám fajnbody na ten další.',
  },
  {
    id: 'erasmus-city',
    name: 'Paula',
    age: 20,
    place: 'University of Ostrava',
    placeCs: 'Ostravská univerzita',
    screen: { kind: 'event', points: 30 },
    en: 'I am in Ostrava on Erasmus. Fajnappka showed me events all over the city, so I got to know Ostrava and met new people.',
    cs: 'Jsem v Ostravě na Erasmu. Fajnappka mi ukázala spoustu akcí po celém městě. Díky nim jsem poznala Ostravu a potkala nové lidi.',
  },
  {
    id: 'baby-pass',
    name: 'Daniel',
    age: 31,
    place: 'Poruba',
    screen: { kind: 'gift', points: 700 },
    en: 'When our daughter was born, the city sent us a Fajnovka with a pass for a year. We never bought the second car. The pram fits in the tram just fine.',
    cs: 'Když se nám narodila dcera, město nám poslalo Fajnovku s roční jízdenkou. Druhé auto jsme nakonec nekoupili. Kočárek se do tramvaje vejde v pohodě.',
  },
  {
    id: 'office-ranking',
    name: 'Martin',
    age: 41,
    place: 'Vítkovice',
    screen: { kind: 'ranking', rank: 2 },
    en: 'Our whole office competes over who rides the most. I am second this month, and I am not giving up. The winner gets breakfast from the boss.',
    cs: 'Celá naše kancelář soutěží, kdo najezdí MHD nejvíc. Tenhle měsíc jsem druhý a nevzdávám to. Vítěz má snídani od šéfa.',
  },
];

/** The stories that a still picture and the print form show. */
export const FEATURED = 6;
