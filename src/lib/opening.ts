/**
 * The first script of a deck page. It runs before the deck exists.
 * A link to a later slide makes the page show no slide until the deck has opened that slide, so the first slide does
 * not show for a moment. If the script of the deck does not start, the page shows itself after 3 seconds.
 *
 * The page carries this text inline. The content policy allows it by its hash, and `astro.config.ts` makes the hash
 * from this text, so the script and its hash cannot differ.
 */
export const OPENING_SCRIPT = [
  'if (Number.parseInt(location.hash.slice(1), 10) > 1) {',
  "  document.documentElement.classList.add('is-opening');",
  "  setTimeout(() => document.documentElement.classList.remove('is-opening'), 3000);",
  '}',
].join('\n');
