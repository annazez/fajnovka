/**
 * The stories of slide 7: how the team sees Fajnovka in a few years.
 *
 * The people are inventions. The places and events are real, and none of them is a partner of the programme yet.
 * The slide says that the team imagines the stories. A story is an example as a whole, so its numbers live here
 * and not in `src/data/numbers.ts`.
 *
 * Write a story as a person tells it to a friend: one moment, one place, and what Fajnovka or Fajnappka changed.
 * The first story is the one that a still picture shows. The print form shows the first three stories, and its
 * sketch shows the screen of the first one. So the sketch of the first story shows an offer.
 * A first name is common in Czech and easy to say in English, and no two stories share a name.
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
    name: 'Ema',
    age: 19,
    place: 'Colours of Ostrava',
    screen: { kind: 'offer', percent: 20, points: 800 },
    en: 'Four days at Colours with my best friend. Fajnovka saved me a thousand crowns on the pass, and the night tram took us home each time.',
    cs: 'Čtyři dny na Colours s nejlepší kamarádkou. Díky Fajnovce jsem na vstupence ušetřila tisícovku a domů nás pokaždé odvezla noční tramvaj.',
  },
  {
    id: 'arena-concert',
    name: 'Adam',
    age: 44,
    place: 'Mustang Aréna',
    screen: { kind: 'event', points: 40 },
    en: 'I went to a concert at Mustang Aréna. Without Fajnappka, I would not even know about it. And the ride there gave me fajnpoints for the next one.',
    cs: 'Vyrazil jsem na koncert do Mustang Arény. Bez Fajnappky bych o něm vůbec nevěděl. A za cestu tam mám fajnbody na ten další.',
  },
  {
    id: 'office-ranking',
    name: 'Pavel',
    age: 41,
    place: 'Vítkovice',
    screen: { kind: 'ranking', rank: 2 },
    en: 'Our whole office competes in Fajnappka over who rides the most. I am second this month, and I am not giving up. The winner gets breakfast from the boss.',
    cs: 'Celá naše kancelář soutěží ve Fajnappce, kdo najezdí MHD nejvíc. Tenhle měsíc jsem druhý a nevzdávám to. Vítěz má snídani od šéfa.',
  },
  {
    id: 'pant-cinema',
    name: 'Klára',
    age: 27,
    place: 'Centrum PANT',
    screen: { kind: 'offer', percent: 20, points: 120 },
    en: 'On Mondays I go to the art cinema at Centrum PANT. My fajnpoints take 20% off the ticket, so I take the tram and leave the car at home.',
    cs: 'V pondělí chodím do artového kina v Centru PANT. Za fajnbody mám lístek o 20 % levnější, tak jedu tramvají a auto nechám doma.',
  },
  {
    id: 'baby-pass',
    name: 'David',
    age: 31,
    place: 'Poruba',
    screen: { kind: 'gift', points: 700 },
    en: 'When our daughter was born, the city sent us a Fajnovka with a pass for a year. We never bought the second car. The pram fits in the tram just fine.',
    cs: 'Když se nám narodila dcera, město nám poslalo Fajnovku s roční jízdenkou. Druhé auto jsme nakonec nekoupili. Kočárek se do tramvaje vejde v pohodě.',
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
    id: 'zoo-grandson',
    name: 'Věra',
    age: 67,
    place: 'Ostrava Zoo',
    placeCs: 'Zoo Ostrava',
    screen: { kind: 'offer', percent: 25, points: 200 },
    en: 'I took my grandson to the zoo. The bus goes all the way to the gate, and my fajnpoints paid for a quarter of the tickets. He wants to go again on Sunday.',
    cs: 'Vzala jsem vnuka do zoo. Autobus jede až k bráně a fajnbody mi zaplatily čtvrtinu vstupného. V neděli chce jet znovu.',
  },
  {
    id: 'summer-centre',
    name: 'Viktor',
    age: 33,
    place: 'Černá louka',
    screen: { kind: 'event', points: 30 },
    en: 'Summer evenings at Černá louka: concerts and an open-air cinema. Fajnappka told me what was on, and each trip there added fajnpoints.',
    cs: 'Letní večery na Černé louce: koncerty a letní kino. Fajnappka mi řekla, co se hraje, a každá cesta tam mi přidala fajnbody.',
  },
  {
    id: 'bolt-tower',
    name: 'Filip',
    age: 24,
    place: 'Bolt Tower',
    screen: { kind: 'offer', percent: 30, points: 180 },
    en: 'We went up Bolt Tower on top of the old blast furnace. Fajnappka had 30% off for fajnpoints, so we watched the sunset over Vítkovice for less.',
    cs: 'Vyjeli jsme na Bolt Tower na vrcholu staré vysoké pece. Ve Fajnappce byla sleva 30 % za fajnbody, tak jsme západ slunce nad Vítkovicemi viděli levněji.',
  },
  {
    id: 'family-ranking',
    name: 'Simona',
    age: 45,
    place: 'Hrabůvka',
    screen: { kind: 'ranking', rank: 1 },
    en: 'Our family competes with the family of my sister. This month we won, so they cook Sunday lunch. The kids check Fajnappka every evening.',
    cs: 'Naše rodina soutěží s rodinou mojí sestry. Tenhle měsíc jsme vyhráli, takže nedělní oběd vaří oni. Děti kontrolují Fajnappku každý večer.',
  },
  {
    id: 'science-centre',
    name: 'Lucie',
    age: 35,
    place: 'Velký svět techniky',
    screen: { kind: 'offer', percent: 20, points: 250 },
    en: 'A rainy Saturday with two kids? Velký svět techniky. Fajnappka gave us 20% off, and the tram ride there was part of the fun.',
    cs: 'Deštivá sobota se dvěma dětmi? Velký svět techniky. Fajnappka nám dala slevu 20 % a jízda tramvají tam byla součástí zábavy.',
  },
  {
    id: 'golden-spike',
    name: 'Marek',
    age: 52,
    place: 'Zlatá tretra',
    screen: { kind: 'event', points: 50 },
    en: 'I saw the best athletes of the world at Zlatá tretra. I went by tram, and the trip gave me 50 fajnpoints for the next event.',
    cs: 'Na Zlaté tretře jsem viděl nejlepší atlety světa. Jel jsem tramvají a za cestu mám 50 fajnbodů na další akci.',
  },
  {
    id: 'new-resident',
    name: 'Nina',
    age: 26,
    place: 'Ostrava-Jih',
    screen: { kind: 'gift', points: 500 },
    en: 'I moved to Ostrava for a new job. The city welcomed me with a Fajnovka and 500 fajnpoints, so I got to know my new city by tram.',
    cs: 'Přestěhovala jsem se do Ostravy za novou prací. Město mě přivítalo Fajnovkou a 500 fajnbody, tak jsem nové město poznávala tramvají.',
  },
  {
    id: 'opera-night',
    name: 'Irena',
    age: 54,
    place: 'Antonín Dvořák Theatre',
    placeCs: 'Divadlo Antonína Dvořáka',
    screen: { kind: 'offer', percent: 15, points: 200 },
    en: 'An evening at the opera. My fajnpoints took 15% off two tickets, and we went home by night tram, still singing.',
    cs: 'Večer v opeře. Za fajnbody jsem měla slevu 15 % na dva lístky a domů jsme jeli noční tramvají a pořád si zpívali.',
  },
  {
    id: 'match-day',
    name: 'Radek',
    age: 29,
    place: 'Baník Ostrava',
    screen: { kind: 'event', points: 40 },
    en: 'Match day! Our whole fan club goes to the stadium by tram now. Fajnappka adds fajnpoints for each home match of Baník.',
    cs: 'Zápasový den! Celý náš fanklub teď jezdí na stadion tramvají. Fajnappka přidá fajnbody za každý domácí zápas Baníku.',
  },
  {
    id: 'plato-gallery',
    name: 'Oskar',
    age: 30,
    place: 'PLATO',
    screen: { kind: 'event', points: 20 },
    en: 'Fajnappka sent me to PLATO, the gallery in the old slaughterhouse. I did not expect much. I stayed for three hours.',
    cs: 'Fajnappka mě poslala do PLATO, galerie ve starých jatkách. Moc jsem nečekal. Zůstal jsem tři hodiny.',
  },
  {
    id: 'faculty-ranking',
    name: 'Leo',
    age: 21,
    place: 'VŠB-TUO',
    screen: { kind: 'ranking', rank: 1 },
    en: 'In Fajnappka, our faculty competes with the other faculties: who rides the most this term? We are first, and the prize is a party at Stodolní.',
    cs: 'Naše fakulta soutěží ve Fajnappce s ostatními, kdo za semestr najezdí víc. Jsme první a cenou je párty na Stodolní.',
  },
  {
    id: 'christmas-markets',
    name: 'Eva',
    age: 58,
    place: 'Masaryk Square',
    placeCs: 'Masarykovo náměstí',
    screen: { kind: 'offer', percent: 10, points: 60 },
    en: 'The Christmas markets with my sister and a hot punch. We took the tram, so nobody had to drive, and Fajnappka found us 10% off.',
    cs: 'Vánoční trhy se sestrou a svařák. Jely jsme tramvají, takže nikdo nemusel řídit, a Fajnappka nám našla slevu 10 %.',
  },
  {
    id: 'halda-sunrise',
    name: 'Mia',
    age: 23,
    place: 'Halda Ema',
    screen: { kind: 'event', points: 30 },
    en: 'Sunrise on Halda Ema with my friends. Fajnappka showed us the bus that goes there at five in the morning, and the trip gave us extra fajnpoints.',
    cs: 'Východ slunce na haldě Ema s kamarády. Fajnappka nám ukázala autobus, který tam jede v pět ráno, a za výlet jsme dostali fajnbody navíc.',
  },
  {
    id: 'philharmonic',
    name: 'Karel',
    age: 61,
    place: 'Janáček Philharmonic',
    placeCs: 'Janáčkova filharmonie',
    screen: { kind: 'offer', percent: 10, points: 150 },
    en: 'I have a season ticket for the Janáček Philharmonic. Fajnovka gives me 10% off and points for each trip. My car stays in the garage all winter.',
    cs: 'Mám předplatné na Janáčkovu filharmonii. Fajnovka mi dává slevu 10 % a body za každou cestu. Auto mi celou zimu stojí v garáži.',
  },
  {
    id: 'seniors-club',
    name: 'Milan',
    age: 72,
    place: 'City centre',
    placeCs: 'Centrum',
    screen: { kind: 'ranking', rank: 3 },
    en: 'Our club of pensioners counts its rides in Fajnappka. I am third, at seventy-two! We meet in the city centre each Thursday.',
    cs: 'Náš klub seniorů počítá jízdy ve Fajnappce. Jsem třetí, a to je mi sedmdesát dva! Každý čtvrtek se potkáváme v centru.',
  },
  {
    id: 'castle-festival',
    name: 'Dana',
    age: 39,
    place: 'Silesian Ostrava Castle',
    placeCs: 'Slezskoostravský hrad',
    screen: { kind: 'offer', percent: 20, points: 120 },
    en: 'A family festival at the castle. The kids loved the knights, and my fajnpoints took 20% off our tickets.',
    cs: 'Rodinná slavnost na hradě. Děti byly z rytířů nadšené a za fajnbody jsem měla vstupenky o 20 % levnější.',
  },
  {
    id: 'polish-days',
    name: 'Kamila',
    age: 34,
    place: 'Centrum PANT',
    screen: { kind: 'event', points: 30 },
    en: 'Polish Days in Ostrava: films, music and food of our neighbours. Fajnappka showed me the programme, and each event gave me fajnpoints.',
    cs: 'Polské dny v Ostravě: filmy, hudba a jídlo našich sousedů. Fajnappka mi ukázala program a každá akce mi dala fajnbody.',
  },
  {
    id: 'town-hall-tower',
    name: 'Erik',
    age: 15,
    place: 'New Town Hall',
    placeCs: 'Nová radnice',
    screen: { kind: 'offer', percent: 50, points: 80 },
    en: 'From the tower of the New Town Hall, you see the whole city. With Fajnappka it was half price, so I took my little brother too.',
    cs: 'Z věže Nové radnice je vidět celé město. S Fajnappkou to bylo za polovic, tak jsem vzal i malého bráchu.',
  },
  {
    id: 'class-challenge',
    name: 'Monika',
    age: 42,
    place: 'Zábřeh',
    screen: { kind: 'ranking', rank: 1 },
    en: 'My class won the school challenge of Fajnovka: the most trips to school by public transport. The prize is a trip to Landek for the whole class.',
    cs: 'Moje třída vyhrála školní výzvu Fajnovky: nejvíc cest do školy MHD. Cenou je výlet celé třídy na Landek.',
  },
  {
    id: 'majales',
    name: 'Ela',
    age: 22,
    place: 'Majáles Ostrava',
    screen: { kind: 'offer', percent: 25, points: 300 },
    en: 'Majáles with my whole year. The tickets were 25% cheaper for fajnpoints, and the night buses took us all home.',
    cs: 'Majáles s celým ročníkem. Za fajnbody byly lístky o 25 % levnější a noční autobusy nás odvezly domů.',
  },
  {
    id: 'gong-show',
    name: 'Robert',
    age: 36,
    place: 'Gong',
    screen: { kind: 'event', points: 40 },
    en: 'A show in Gong, the hall inside an old gas tank. Fajnappka told me about it a week before, and the ride there gave me 40 fajnpoints.',
    cs: 'Představení v Gongu, sále ve starém plynojemu. Fajnappka mi o něm řekla týden předem a za cestu tam mám 40 fajnbodů.',
  },
  {
    id: 'birthday-gift',
    name: 'Julie',
    age: 18,
    place: 'Mariánské Hory',
    screen: { kind: 'gift', points: 200 },
    en: 'For my eighteenth birthday, Fajnovka gave me 200 fajnpoints. I spent them on a concert with my friends, and we all went by tram.',
    cs: 'K osmnáctinám mi Fajnovka dala 200 fajnbodů. Utratila jsem je za koncert s kamarády a všichni jsme jeli tramvají.',
  },
  {
    id: 'flora-spring',
    name: 'Helena',
    age: 63,
    place: 'Flora Ostrava',
    screen: { kind: 'offer', percent: 15, points: 100 },
    en: 'Flora Ostrava in spring, with flowers everywhere. Fajnappka gave me 15% off, and I went there by tram with my friend.',
    cs: 'Jarní Flora Ostrava a všude květiny. Fajnappka mi dala slevu 15 % a jela jsem tam s kamarádkou tramvají.',
  },
  {
    id: 'beats-nights',
    name: 'Denis',
    age: 25,
    place: 'Beats for Love',
    screen: { kind: 'event', points: 60 },
    en: 'Three nights at Beats for Love. The trams ran all night, and each ride to Vítkovice gave me fajnpoints.',
    cs: 'Tři noci na Beats for Love. Tramvaje jezdily celou noc a každá cesta do Vítkovic mi dala fajnbody.',
  },
];
