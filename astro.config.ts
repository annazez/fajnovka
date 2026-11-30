import { createHash } from 'node:crypto';

import { satteri } from '@astrojs/markdown-satteri';
import { defineConfig, fontProviders } from 'astro/config';

import { SITE } from './src/data/site.ts';
import { defaultLocale, locales } from './src/i18n/locales.ts';
import { manualMarkdown } from './src/lib/markdown.ts';
import { OPENING_SCRIPT } from './src/lib/opening.ts';

/** The hash with which the content policy allows an inline script that the build does not make. */
const hashOf = (source: string): `sha256-${string}` => `sha256-${createHash('sha256').update(source).digest('base64')}`;

/** `pnpm run test:coverage` sets this: the build is then for the measurement of the page scripts. */
const COVERAGE = process.env.COVERAGE === '1';

type UnicodeRange = [string, ...string[]];

/**
 * Montserrat ships as one file for each Unicode subset. The two files are two variants of ONE family:
 * the browser then takes a Czech letter from the second file. With two families, a letter that the first family
 * does not have goes to the fallback of that family (a font of the system) and never reaches the second family.
 */
const subset = (name: 'latin' | 'latin-ext', unicodeRange: UnicodeRange) => ({
  src: [`@fontsource-variable/montserrat/files/montserrat-${name}-wght-normal.woff2`] as [string],
  weight: '100 900',
  style: 'normal' as const,
  unicodeRange,
});

export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  i18n: { locales: [...locales], defaultLocale },
  build: { inlineStylesheets: 'always' },
  // Each page carries its content policy. The build gives each script and each style of the page a hash,
  // so the browser runs nothing that the build did not make. `public/_headers` adds the headers that a page cannot set.
  security: {
    csp: {
      directives: [
        "default-src 'none'",
        "img-src 'self'",
        "font-src 'self'",
        "connect-src 'self'",
        "base-uri 'none'",
        "form-action 'none'",
        // Trusted Types: a script cannot make HTML or a script from a string. The site has no policy that permits it.
        "require-trusted-types-for 'script'",
      ],
      // The first script of a deck page is inline, so the build does not hash it. See `src/lib/opening.ts`.
      scriptDirective: { hashes: [hashOf(OPENING_SCRIPT)] },
    },
  },
  // The manual has no code blocks. The default highlighter writes inline styles, and the content policy forbids them.
  markdown: { processor: satteri({ hastPlugins: [manualMarkdown] }), syntaxHighlight: false },
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Montserrat',
      cssVariable: '--font-montserrat',
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        // The order matters: `Base.astro` preloads the first file on each page and the second file on a Czech page.
        variants: [
          subset('latin', [
            'U+0000-00FF',
            'U+0131',
            'U+0152-0153',
            'U+02BB-02BC',
            'U+02C6',
            'U+02DA',
            'U+02DC',
            'U+0304',
            'U+0308',
            'U+0329',
            'U+2000-206F',
            'U+20AC',
            'U+2122',
            'U+2191',
            'U+2193',
            'U+2212',
            'U+2215',
            'U+FEFF',
            'U+FFFD',
          ]),
          subset('latin-ext', [
            'U+0100-02BA',
            'U+02BD-02C5',
            'U+02C7-02CC',
            'U+02CE-02D7',
            'U+02DD-02FF',
            'U+1D00-1DBF',
            'U+1E00-1E9F',
            'U+1EF2-1EFF',
            'U+2020',
            'U+20A0-20AB',
            'U+20AD-20C0',
            'U+2113',
            'U+2C60-2C7F',
            'U+A720-A7FF',
          ]),
        ],
      },
    },
  ],
  vite: {
    css: {
      transformer: 'lightningcss',
      lightningcss: { drafts: { customMedia: true } },
    },
    // The coverage run reads the page scripts as their source. So the build does not minify them there,
    // and it writes a map from each built script to its source.
    build: { cssMinify: 'lightningcss', sourcemap: COVERAGE, ...(COVERAGE ? { minify: false } : {}) },
  },
});
