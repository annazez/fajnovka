import { describe, expect, test } from 'vitest';

import { keepLastWords, typeset } from '../../src/lib/typeset.ts';

/** Shows each non-breaking space as a low line, so a person can read the expected text. */
const shown = (text: string): string => text.replaceAll(' ', '_');

describe('typography rules', () => {
  test('a line of a title ends with two words that stay together', () => {
    expect(shown(keepLastWords('Start investing in riders.'))).toBe('Start investing in_riders.');
    expect(shown(keepLastWords('Investujme do cestujících.'))).toBe('Investujme do_cestujících.');
    expect(keepLastWords('Fajnovka!')).toBe('Fajnovka!');
  });

  test('a name stays with its year, in each language', () => {
    expect(shown(typeset('Bamberg 2006 and Thøgersen 2009', 'en'))).toBe('Bamberg_2006 and Thøgersen_2009');
    expect(shown(typeset('Výroční zpráva DPO 2025', 'cs'))).toBe('Výroční zpráva DPO_2025');
  });

  test('English: an amount of money stays in one piece', () => {
    expect(shown(typeset('It costs CZK 7.2 million a year.', 'en'))).toBe('It costs CZK_7.2_million a year.');
    expect(shown(typeset('about CZK +299 million, or CZK −24 million', 'en'))).toBe(
      'about CZK_+299_million, or CZK_−24_million',
    );
    expect(shown(typeset('162 thousand passes for CZK 95', 'en'))).toBe('162_thousand passes for CZK_95');
  });

  test('English: other numbers and words keep their ordinary spaces', () => {
    const text = 'In 10 years, 410 people a year (280–600) and 12,000 holders.';
    expect(typeset(text, 'en')).toBe(text);
  });

  test('Czech: a number with a space between its thousands stays in one piece', () => {
    // The first PDF of the manual broke "12 000" at the end of a line.
    expect(shown(typeset('odhadem 12 000 držitelů', 'cs'))).toBe('odhadem 12_000_držitelů');
    expect(shown(typeset('celkem 1 240 000 bodů a 258 764 lidí', 'cs'))).toBe('celkem 1_240_000_bodů a_258_764_lidí');
  });

  test('Czech: a number stays with its unit, and "mil." stays with "Kč"', () => {
    expect(shown(typeset('sleva 50 % za 7,2 mil. Kč ročně', 'cs'))).toBe('sleva 50_% za 7,2_mil._Kč ročně');
    expect(shown(typeset('162 tis. Kč za 6 měsíců', 'cs'))).toBe('162_tis._Kč za 6_měsíců');
  });

  test('Czech: two one-letter words in a row both stay with the next word', () => {
    // The first rule took the space before a word, so the second word of a pair kept an ordinary space.
    expect(shown(typeset('dětmi a s nimi a v Ostravě', 'cs'))).toBe('dětmi a_s_nimi a_v_Ostravě');
  });

  test('Czech: a one-letter word stays with the next word', () => {
    expect(shown(typeset('V Ostravě a okolí (s dětmi) „k zastávce“', 'cs'))).toBe(
      'V_Ostravě a_okolí (s_dětmi) „k_zastávce“',
    );
  });

  test('Czech: the parts of a date are not the thousands of a number', () => {
    expect(typeset('13. 11. 2026', 'cs')).toBe('13. 11. 2026');
    expect(shown(typeset('2 087 mil. Kč (2025)', 'cs'))).toBe('2_087_mil._Kč (2025)');
  });

  test('a text with non-breaking spaces stays as it is', () => {
    const text = 'CZK 7.2 million';
    expect(typeset(text, 'en')).toBe(text);
  });
});
