/** Addresses of the site and of its source code. */
export const SITE = 'https://fajnovka.annazez.com';
export const REPOSITORY = 'https://github.com/annazez/fajnovka';

/**
 * The picture that an app shows for a link to a page (Open Graph): the first slide of the page language.
 * 1200 × 630 pixels is the size that the large previews of the social networks and the chat apps use.
 * `pnpm run share:image` makes the files.
 */
export const SHARE = {
  width: 1200,
  height: 630,
  path: (locale: string): string => `/share/fajnovka-${locale}.png`,
} as const;

/** The PDF of the deck in one language: the print form, one page for each slide. `pnpm run deck:pdf` makes the file. */
export const deckPdf = (locale: string): string => `/deck/fajnovka-deck-${locale}.pdf`;
