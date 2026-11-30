/**
 * Typography rules that a writer must not do by hand.
 * All languages: a name stays with the year that follows it ("Bamberg 2006"), and "CZK" stays with its amount.
 * English: an amount stays with "million" or "thousand".
 * Czech: a one-letter preposition or conjunction stays with the next word, a number stays in one piece
 * ("12 000") and with its unit ("50 %", "7 dní"), and "mil." stays with "Kč".
 */
import type { Locale } from '../i18n/locales.ts';

const NBSP = ' ';
const NAME_AND_YEAR = /(\p{L}) (?=\d{4}(?!\d))/gu;
const CURRENCY_AND_AMOUNT = /(CZK) (?=[+−-]?\d)/g;
const AMOUNT_AND_SCALE = /(\d) (?=(?:million|thousand)\b)/g;
// The lookbehind does not take the space before the word, so two one-letter words in a row both stay with the next word.
const ONE_LETTER_WORD = /(?<=^|[\s(„])([ksvzouai]) /giu;
const THOUSANDS = /(\d) (?=\d{3}(?!\d))/g;
const NUMBER_AND_UNIT = /(\d) (?=[\p{L}%])/gu;
const SCALE_AND_CURRENCY = /(mil\.|tis\.|mld\.) (?=Kč)/g;

/**
 * A line of a title ends with two words, so its last word never stands alone on a narrow screen.
 * The rule keeps a short word with its noun at the end, as in "in riders." and "do cestujících.".
 */
export function keepLastWords(line: string): string {
  return line.replace(/ (?=\S+$)/u, NBSP);
}

export function typeset(text: string, locale: Locale): string {
  const shared = text.replace(NAME_AND_YEAR, `$1${NBSP}`).replace(CURRENCY_AND_AMOUNT, `$1${NBSP}`);
  if (locale !== 'cs') return shared.replace(AMOUNT_AND_SCALE, `$1${NBSP}`);
  return shared
    .replace(ONE_LETTER_WORD, `$1${NBSP}`)
    .replace(THOUSANDS, `$1${NBSP}`)
    .replace(NUMBER_AND_UNIT, `$1${NBSP}`)
    .replace(SCALE_AND_CURRENCY, `$1${NBSP}`);
}
