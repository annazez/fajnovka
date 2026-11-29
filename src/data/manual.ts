/** Facts about the manual that are the same in each language. */
import { localePath, type Locale } from '../i18n/locales.ts';

export const manual = {
  authors: ['Anna Zezulka', 'Richard Albrecht', 'Jakub Dedek'],
  /** Year and month of this edition. The page does not show it. The description of the page for programs has it. */
  published: '2026-11',
} as const;

/** Address of the PDF of the manual in one language. `pnpm run manual:pdf` makes the file. */
export function manualPdf(locale: Locale): string {
  return `/manual/fajnovka-manual-${locale}.pdf`;
}

/** Address of the manual as one Markdown text in one language. It is for programs that read the manual. */
export function manualMd(locale: Locale): string {
  return localePath(locale, '/manual.md');
}
