/**
 * Czech texts. The shape must match `en.ts`; the type check fails when a text is missing.
 * Non-breaking spaces come from `typeset()`. Do not add them by hand.
 */
import type { Dictionary } from './index.ts';

export const cs: Dictionary = {
  meta: {
    // The name of the browser tab: short, so that a tab among many shows it whole. The description explains the rest.
    title: 'Fajnovka',
    description: 'Fajnovka je návrh věrnostního programu pro MHD v Ostravě. Tříminutový pitch, MSIC LabZero.',
  },
  ui: {
    deck: 'Pitch Fajnovka',
    announce: 'Snímek %n z %total: %title',
    controls: 'Ovládání snímků',
    previous: 'Předchozí snímek',
    next: 'Další snímek',
    goTo: 'Přejít na snímek %n',
    pause: 'Zastavit animace',
    play: 'Spustit animace',
    fullscreen: 'Celá obrazovka',
    print: 'Vytisknout slidy',
    exitFullscreen: 'Ukončit celou obrazovku',
    language: 'Jazyk',
    manual: 'Zobrazit kompletní manuál',
    notes: 'Text pro řečníka',
  },
  title: {
    slogan: 'Jezdi fajně. Žij Ostravou.',
    notes: 'Dobrý den. Jsme tým Fajnovka. Fajnovka je věrnostní program pro MHD v Ostravě.',
  },
  problem: {
    title: ['Zastávka je blízko.', 'Přesto vítězí auto.'],
    cars: 'automobilová doprava od roku {reportFrom:year}',
    riders: 'cestující MHD od roku {reportFrom:year}',
    trend: 'Při tomto trendu za {trendYears} let asi o {fareLoss:mczk} ročně méně na jízdném.',
    source:
      'Celostátní sčítání dopravy ŘSD {reportFrom:year} a {reportTo:year} · Výroční zprávy DPO {reportFrom:year}–{reportTo:year} · odhad v cenách roku {reportTo:year}',
    notes:
      'Ostrava má dobrou MHD a zastávka je blízko. Přesto vítězí auto. Od roku {reportFrom:year} vzrostla automobilová doprava o {carTrafficGrowth:percent} a MHD ztratila {ridersLost:percent} cestujících. Když to tak půjde dál, přijde DPO za {trendYears} let o dalších {ridersLostNext:percent} cestujících. To je asi {fareLoss:mczk} ročně na jízdném.',
  },
  product: {
    title: ['Odpovědí je Fajnovka.'],
    points: {
      card: 'ODISka v novém designu',
      loyalty: 'Věrnostní program',
      points: 'Fajnbody za jízdy MHD',
      app: 'Zážitky a akce s Fajnappkou',
    },
    notes:
      'Odpovědí je Fajnovka. Dává ODISce nový design a dělá z ní věrnostní program. Za jízdy MHD sbíráte fajnbody. V aplikaci Fajnappka je měníte za zážitky a akce ve městě.',
  },
  evidence: {
    title: ['Proč Fajnovka dává smysl.'],
    items: {
      donors: {
        lead: 'Dárci krve',
        text: 'darují častěji, když se blíží k další medaili.',
        source: 'Lacetera a Macis 2010',
      },
      movers: {
        lead: 'V Kodani i Stuttgartu',
        text: 'zabrala jízdenka zdarma u lidí, kteří se právě stěhovali.',
        source: 'Thøgersen 2009, Bamberg 2006',
      },
      loyalty: {
        lead: '{loyaltyYears} let věrnostních programů',
        text: 'ukazuje kladný vliv. Spoléhají na ně banky i supermarkety.',
        source: 'Belli a kol. 2022',
      },
    },
    notes:
      'Proč Fajnovka dává smysl? Dárci krve darují častěji, když se blíží k další medaili. V Kodani i ve Stuttgartu zabrala jízdenka zdarma u lidí, kteří se právě stěhovali. A {loyaltyYears} let věrnostních programů ukazuje kladný vliv. Spoléhají na ně banky i supermarkety.',
  },
  trust: {
    title: ['Lidé jdou za těmi, kterým věří.'],
    items: {
      ambassadors: {
        lead: 'Ambasadoři',
        text: 'jezdí taky: sportovci, herci a muzikanti z Ostravy.',
      },
      employers: {
        lead: 'Zaměstnavatelé',
        text: 'dávají Fajnovku zaměstnancům jako benefit.',
      },
      groups: {
        lead: 'Skupiny',
        text: 'sbírají fajnbody společně: rodiny, přátelé, kolegové.',
      },
    },
    notes:
      'Lidé jdou za těmi, kterým věří. Ambasadoři jsou známé tváře Ostravy, které jezdí MHD. Díky nim je MHD vidět a lidé jí věří. Zaměstnavatelé dávají Fajnovku jako benefit, takže kolegové jezdí společně. A skupiny, tedy rodina, přátelé nebo kolegové, sbírají fajnbody společně.',
  },
  business: {
    title: ['Zastavme odliv.', 'Získejme nové cestující.'],
    axis: 'Tržby z předplatného, mil. Kč ročně, odhad',
    with: 'S Fajnovkou',
    without: 'Bez Fajnovky',
    gain: { value: '+{revenueGain:short}', unit: 'ročně', text: 'navíc z předplatného v roce {revenueTo:year}' },
    summary:
      'Čárový graf tržeb DPO z předplatného od roku {reportTo:year} do roku {revenueTo:year}. Bez Fajnovky klesnou na {revenueWithout} milionů korun ročně. S Fajnovkou zůstanou na {revenueWith} milionech.',
    breakEven: { value: '{breakEvenYear:year}', text: 'od tohoto roku Fajnovka vydělá víc, než stojí' },
    cost: {
      value: '{programmeCost:short}',
      unit: 'ročně',
      text: '{compensationShare:percent} toho, co město platí DPO',
    },
    source: 'Výroční zpráva DPO {reportTo:year}',
    notes:
      'Podle trendu od roku {reportFrom:year} ztrácí DPO asi {yearlyDecline:percent} cestujících ročně a s nimi i tržby. S Fajnovkou zůstanou tržby z předplatného blízko dnešní úrovně: v roce {revenueTo:year} jsou o {revenueGain:mczk} ročně vyšší než bez ní. Program stojí {compensationShare:percent} toho, co město DPO už platí, a od roku {breakEvenYear:year} vydělá víc, než stojí.',
  },
  stories: {
    title: ['Jak vidíme Fajnovku', 'za pár let.'],
    note: 'Příběhy, které si s Fajnovkou představujeme.',
    list: 'Příběhy cestujících',
    previous: 'Předchozí příběh',
    next: 'Další příběh',
    app: {
      name: 'Fajnappka',
      label: 'Náčrt aplikace Fajnappka',
      points: 'fajnbodů',
      use: 'Využít',
      trip: 'za cestu tam',
      plan: 'Najít spoj',
      group: 'místo ve skupině za měsíc',
      gift: 'jako dárek',
      accept: 'Přijmout',
      tabs: { card: 'Moje Fajnovka', offers: 'Nabídky', events: 'Akce', community: 'Komunita' },
    },
    notes:
      'Takhle vidíme Fajnovku za pár let. Michael vezme děti na Landek, protože mu Fajnappka nabídne slevu za fajnbody. Ema ušetří na Colours of Ostrava. Celá kancelář soutěží, kdo najezdí nejvíc. Fajnappka lidem ukazuje, co se v Ostravě děje, a MHD je tam doveze.',
  },
  ask: {
    title: ['Přestaňme investovat do aut.', 'Investujme do cestujících.'],
    address: 'Prezentace a kompletní manuál',
    notes:
      'Přestaňme tedy investovat do aut a začněme investovat do cestujících. Fajnovka stojí {programmeCost:mczk} ročně a od roku {breakEvenYear:year} vydělá víc, než stojí. Děkujeme.',
  },
  manual: {
    title: 'Kompletní manuál',
    lead: 'Věrnostní program MHD pro Ostravu: zákazníci, odměny, důkazy, financování, pilot a zdroje.',
    description:
      'Kompletní manuál Fajnovky, návrhu věrnostního programu MHD pro Ostravu: zákazníci, odměny, důkazy, byznys model, pilot a zdroje.',
    contents: 'Obsah',
    download: 'Stáhnout jako PDF',
    pitch: 'Zpět na pitch',
    table: 'Tabulka: %title. Všechny sloupce zobrazíte posunem do strany.',
    figure: 'Graf: %title. Celý graf zobrazíte posunem do strany.',
    chart: {
      kinds: { line: 'Čárový graf', bars: 'Sloupcový graf', ranges: 'Graf rozpětí' },
      line: '%name: z hodnoty %from v roce %start na %to v roce %end',
      bar: '%name: %value',
      range: '%name: %mid, v rozpětí od %low do %high',
      year: 'Rok',
      total: 'Celkem',
      pandemic: 'pandemie',
      units: {
        passengers: 'mil. cestujících',
        people: 'lidí ročně',
        extra: 'cestující navíc',
        mczk: 'mil. Kč',
      },
      scenarios: { worse: 'Pesimistický', base: 'Základní', better: 'Optimistický' },
      revenue: { with: 'S Fajnovkou', without: 'Bez Fajnovky' },
      budget: { shared: 'Společné náklady' },
      levers: {
        return: 'Vrátit odešlého',
        keep: 'Udržet stálého',
        acquire: 'Získat nového z auta',
      },
      region: {
        city: 'DPO a město',
        kodis: 'KODIS',
        partners: 'Partneři',
        cars: 'Ušetřené externí náklady aut',
      },
    },
  },
};
