# Fajnovka: pitch deck and manual

[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/17324/badge)](https://www.bestpractices.dev/projects/17324)

Web presentation for the pitch of Fajnovka, a proposed public transport loyalty programme for Ostrava (MSIC LabZero 2026), and the full manual of the proposal.

- Deck: <https://fajnovka.annazez.eu> (English), <https://fajnovka.annazez.eu/cs/> (Czech), each with a PDF
- Manual: <https://fajnovka.annazez.eu/manual/> (English), <https://fajnovka.annazez.eu/cs/manual/> (Czech), each with a PDF

This is a proposal by a student team. It is not an official product of the City of Ostrava, DPO or KODIS.

## Present

| Action                 | Input                                                         |
| ---------------------- | ------------------------------------------------------------- |
| Next slide             | `→` `↓` `Space` `Enter` `PageDown` (clicker)                  |
| Previous slide         | `←` `↑` `Backspace` `PageUp` (clicker)                        |
| Go to a slide          | `1`–`8`, `Home`, `End`, or a stop on the bottom line          |
| Full screen            | `F`, or the button at the bottom right                        |
| Pause the animations   | `P`, or the button at the bottom right                        |
| Speaker text and timer | `N` (`R` resets the timer)                                    |
| The full manual        | The book in the left corner (it shows when the pointer moves) |
| Language               | The switch on the first slide (`/` English, `/cs/` Czech)     |

On a touch screen, swipe left or right. The address keeps the slide number (`/#4`).

The trams on the first slide are about as full as the real vehicles of DPO at this minute. At a stop, the passengers leave the tram one at a time, and then the passengers at the stop board one at a time. The slide shows no numbers; `/api/occupancy` gives them. Without a connection, the slide uses a stored reading from Friday 13 November 2026.

The page needs the network only for the first load. Open it before the pitch starts.

## For AI agents

A program gets the same content as a person, in a form that it can read without the layout.

| What | Address |
| --- | --- |
| Guide to the site (llms.txt) | `/llms.txt` |
| The manual as one Markdown text | `/manual.md`, `/cs/manual.md` |
| Live data of DPO, and its description | `/api/occupancy`, `/openapi.json` |
| Catalogue of resources (ARD) | `/.well-known/ard.json`; `/.well-known/ai-catalog.json` is the older form |
| What each page is (JSON-LD) | a `script` element of the type `application/ld+json` in each page |
| Tools in the browser (WebMCP) | deck: `list_slides`, `go_to_slide`, `get_live_occupancy`; manual: `list_chapters`, `get_chapter` |

A browser gives the tools to its agent only if it has WebMCP (`document.modelContext`). In November 2026, Chrome has WebMCP as an origin trial, from version 149 to version 162. A site needs a token from Google, and sends it in the `Origin-Trial` header. `public/_headers` has the token of this site. The token ends on 30 March 2027, with the trial. Without WebMCP, the pages work as before.

## Develop

```sh
pnpm install
pnpm run dev        # http://localhost:4321
pnpm run check      # format, types, code, styles, writing rules and licences
pnpm run build      # static site in dist/
pnpm run test:unit  # tests of the pure code, the texts and the PDF files
pnpm run build:test # the same site for the browser tests: it asks for live data, and each test gives the answer
pnpm run test:e2e   # browser tests (Chromium, Firefox, WebKit); run build:test first
pnpm run test:lighthouse # Lighthouse scores of each page, as a phone and as a desktop computer
pnpm test           # all automated tests: test:unit, build:test and test:e2e
pnpm run test:coverage # how much of the page scripts the browser tests run; it builds the site itself
pnpm run test:live  # after build:cloudflare: the live site gives each file of the build, byte for byte
pnpm run manual:pdf # print the manual to public/manual/*.pdf
pnpm run deck:pdf   # print the deck to public/deck/*.pdf, one page for each slide
```

Node 22.23.4 or later is necessary (Astro 7).

## Structure

```text
src/
  pages/                   the deck and the manual, one page for each language; the files for AI agents
  components/Deck.astro    the list of slides sets the order of the pitch
  components/Manual.astro  cover, contents and chapters of the manual
  slides/NN-Name.astro     one file for each slide: layout, and its script if it has one
  content/manual/          the chapters of the manual, one Markdown file for each language
  i18n/en.ts, cs.ts        all texts of the deck, speaker notes, labels of the manual
  i18n/stories.ts          the stories of slide 7, in the two languages
  data/numbers.ts          every number in the deck, with its source
  data/model.ts            data behind the charts of the manual and the chart of slide 6
  data/scene.ts            the tram scene of the title slide
  lib/                     pure functions (formats, typography, scene model, charts, Markdown rules)
  lib/agents.ts, tools.ts  what the site gives to AI agents: llms.txt, Markdown, catalogue, JSON-LD, tools
  scripts/                 deck engine and the scenes of the slides
  styles/                  design tokens, reset, deck styles, manual styles
api/occupancy.ts           server function (a Worker of Cloudflare): how full the vehicles of DPO are now
wrangler.json              how Cloudflare serves the site and runs the server function
public/_headers            the security headers of each file of the site
scripts/manual-pdf.ts      prints the manual to PDF
scripts/deck-pdf.ts        prints the deck to PDF
scripts/share-image.ts     makes the picture of the first slide for shared links
scripts/                   the checkers of the project, the Lighthouse run, the settings of the repository
public/manual/             the PDF files of the manual
public/deck/               the PDF files of the deck
public/share/              the pictures of the first slide for shared links
docs/                      the documents of the project
tests/unit/                Vitest tests
tests/e2e/                 Playwright tests
.github/                   workflows, Dependabot, templates, the rule of the main branch
```

## Change the content

- **Text:** edit `src/i18n/en.ts` and `src/i18n/cs.ts`. `notes` is the text that the speaker says.
- **Numbers:** edit `src/data/numbers.ts` only. A text refers to a number as `{key}` or `{key:format}`.
- **Order:** change the `slides` list in `src/components/Deck.astro`.
- **PDF of the deck:** after each change of a slide, run `pnpm run deck:pdf`, then commit the two PDF files and `src/data/deck-pdf.json`.
- **First slide:** after a change, run `pnpm run share:image`, then commit the pictures in `public/share/` and `src/data/share-image.json`. An app shows this picture for a link to the site.

## Change the manual

- **Text:** edit the chapter in `src/content/manual/en/` and the same chapter in `src/content/manual/cs/`. Keep the same headings, tables, lists and links in the two languages.
- **Chart:** write `![Caption.](figure:<name>)` on its own line. The charts are in `src/lib/figures.ts`.
- **PDF:** run `pnpm run manual:pdf`, then commit the two PDF files and `src/data/manual-pdf.json`.

## Design

- Colours and type follow the [City of Ostrava design manual](https://ostrava.cz/cs/o-meste/logo-mesta-ostravy/designmanual): `#00ADD0`, `#003C69`, white.
- Montserrat replaces Gotham, because Gotham needs a licence.
- Wide screens show a fixed 192 × 108 rem stage. Phones and zoomed windows show a 108 rem column that scrolls.
- The `FAJNOVKA!!!` wordmark and the pictograms come from the team's graphic pack. The wordmark is a working proposal. The official `OSTRAVA!!!` logo is not used, because the city must approve each use.

The rules that keep the deck simple are in [`AGENTS.md`](AGENTS.md).

## Documents

| Document                                         | Content                                                     |
| ------------------------------------------------ | ----------------------------------------------------------- |
| [`AGENTS.md`](AGENTS.md)                         | The rules of the project, for people and AI agents          |
| [`CONTRIBUTING.md`](CONTRIBUTING.md)             | How to make a change                                        |
| [`GOVERNANCE.md`](GOVERNANCE.md)                 | Who decides, who has which role                             |
| [`docs/design-system.md`](docs/design-system.md) | Colours, type, layout, pictograms, motion                   |
| [`docs/architecture.md`](docs/architecture.md)   | The parts of the site and how they work together            |
| [`docs/content.md`](docs/content.md)             | The story, the sources and the materials                    |
| [`docs/quality.md`](docs/quality.md)             | The tests, the workflows and the settings of the repository |
| [`docs/security.md`](docs/security.md)           | What the site protects, the attacks and what stops them     |
| [`docs/writing.md`](docs/writing.md)             | The writing rules for documents and commit messages         |

## Deploy

Workers Builds of Cloudflare builds each push to `main` (`pnpm run build:cloudflare`) and serves it at the address above (`pnpm run deploy`). `wrangler.json` has the settings. The site is static, with one server function near Frankfurt that reads the public vehicle feed of DPO. The site has no analytics and no cookies. People and programs can read each page (`robots.txt` permits all), but each answer of the server tells search engines not to list it (`X-Robots-Tag: noindex, nofollow`).

## Licence

Copyright © 2026 Anna Zezulka, Richard Albrecht and Jakub Dedek.

- The program code and its documentation: Licensed under the EUPL (European Union Public Licence 1.2). See [`LICENSE.md`](LICENSE.md).
- The content (texts, manual, charts, pictures, wordmark): CC BY-NC-ND 4.0, with a wider permission for the City of Ostrava. See [`LICENSE-CONTENT.md`](LICENSE-CONTENT.md).

The names of the two files have the spelling `LICENSE`, because some programs find a licence only in a file with that name.

Report a problem or propose a change with an [issue form](https://github.com/annazez/fajnovka/issues/new/choose). Report a security problem as [`SECURITY.md`](SECURITY.md) tells you. All persons who take part obey the [code of conduct](CODE_OF_CONDUCT.md).
