# Quality

Each rule that a program can check has a gate. A change reaches the live site only if all gates pass. This document lists the gates, and the few checks that only a person can do.

## Commands

Run these commands before you push. CI runs the same commands.

| Command | What it checks |
| --- | --- |
| `pnpm run check` | Format (Prettier), types (TypeScript, strictest), code (ESLint), styles (Stylelint), writing rules, licences of the packages |
| `pnpm run test:unit` | The pure code in `src/lib` and the server function in `api`: each line and each branch must run in a test |
| `pnpm run build:test`, then `pnpm run test:e2e` | The pages in three browser engines, on a stage and on a phone |
| `pnpm run test:lighthouse` | The Lighthouse scores of each page, as a phone and as a desktop computer |
| `pnpm test` | All automated tests in one command: the unit tests, the test build and the browser tests |
| `pnpm run test:coverage` | The scripts of the pages: the browser tests must run 90 % of their statements and 80 % of their branches |
| `pnpm run build:cloudflare`, then `pnpm run test:live` | The live site: it gives each file of the build, byte for byte. CI runs this check each Monday |

## Unit tests

Vitest runs the files in `tests/unit/`. The coverage limit for `src/lib` and for `api` is 100 %: 727 statements and 309 branches on 30 November 2026.

The scripts of the pages need a browser, so the unit tests do not measure them. `pnpm run test:coverage` does that. It builds the site without minified scripts and runs the browser tests in the projects `chromium` and `phone-chromium`. Chromium tells which code ran, and `scripts/coverage.ts` adds the result up for each source file.

The limits are 90 % of the statements and 80 % of the branches. On 30 November 2026, the run of CI gave 526 of 544 statements (96.7 %) and 154 of 178 branches (86.5 %). A computer that skips the tests with reference pictures gets a few statements less.

The measured files are the scripts in `src/scripts`, the script blocks of the components and the data that they import. The code in `src/lib` is not in this sum. The unit tests already hold it at 100 %, and a browser runs only a part of it.

| File | What it keeps |
| --- | --- |
| `format`, `texts` | Number formats; each number of the deck comes from `numbers.ts` |
| `scene`, `path` | The model of the tram scene and the geometry of its lines |
| `figures`, `markdown` | The charts and the Markdown rules of the manual |
| `revenue`, `tilt` | The chart of slide 6 comes from the model; the card of slide 3 never turns over |
| `manual`, `pdf` | The two languages have the same chapters, blocks and links; the PDF files of the manual and the deck are complete |
| `stories`, `qr` | The stories of slide 7 and their reel; the QR code of slide 8 gives the address back |
| `typeset`, `opening` | A number stays on one line with its unit and its currency; the first script of a deck page |
| `properties` | Rules for all inputs, not only for examples: fast-check tries many inputs to break each rule, and it shows the smallest input that breaks it |
| `agents`, `tools` | The files and tools for AI agents |
| `occupancy`, `live` | The reading of DPO: the server function and the page |
| `headers` | The security headers in `public/_headers` and the settings of the Worker in `wrangler.json` |
| `ste`, `licences`, `need` | The checkers of the project itself; the name of the licence file of the project |

## Browser tests

Playwright runs the files in `tests/e2e/` in six projects: Chromium, Firefox and WebKit, each on a stage of 1920 × 1080 and on a phone.

| File            | What it keeps                                                                              |
| --------------- | ------------------------------------------------------------------------------------------ |
| `navigation`    | Keys, clicker, swipe, the address, the two languages                                       |
| `controls`      | Pause, full screen, speaker text, reduced motion                                           |
| `scene`         | The tram scene: one passenger at a time, the ring, the still picture                       |
| `live`          | The live data: one request, a safe fallback, no restart of the trams                       |
| `manual`        | Contents, charts, tables, the PDF, print                                                   |
| `stories`       | The reel of slide 7: the next story, the pause, a new visit                                |
| `print`         | The print form of the deck, its tram, the print button, the PDF, the QR code               |
| `agents`        | The files and the browser tools for AI agents                                              |
| `share`         | The preview of a shared link: Open Graph data, the picture of today                        |
| `security`      | The content policy stops scripts and styles from outside the build, and HTML from a string |
| `accessibility` | WCAG 2.2, levels A and AA, with axe: each slide and the manual                             |
| `design`        | The wordmark, the pictograms and the layout of each slide                                  |
| `fonts`         | Each letter comes from the font of the project (Chromium)                                  |
| `visual`        | The picture of each slide in Chromium                                                      |

## Lighthouse

`scripts/lighthouse.ts` measures the deck and the manual in the two languages, as a phone and as a desktop computer. The result is the middle of three runs.

Each of the five categories must have the full score: performance, accessibility, best practices, SEO and agentic browsing. One limit is lower. The performance of the manual on a phone must be 0.9 or more. The manual is one long page, and its layout takes time on the slow processor of the phone test.

## Reference pictures

`tests/e2e/visual.spec.ts` compares each slide with a reference picture. The comparison runs only in CI, because each machine draws letters a little differently. The comparison accepts a small number of different pixels, so the workflow draws each picture again, not only the pictures that fail.

After a change of the design, draw the pictures again.

1. Open the Actions tab of the repository and run the workflow "Update the pictures" on your branch.
2. Find the new branch `pictures/<number>`. The workflow puts the pictures that changed there.
3. Look at each picture that changed.
4. Merge the branch `pictures/<number>` into your branch, then delete it.

## Workflows

| Workflow | When | Jobs |
| --- | --- | --- |
| `ci.yml` | Each push and pull request | Static checks, unit tests, browser tests in six projects, the coverage of the page scripts, Lighthouse. `ci-ok` passes only if all pass. |
| `security.yml` | Each push and pull request, and each Monday | CodeQL, OSV-Scanner, review of new dependencies, Semgrep, actionlint, zizmor, a list of software parts (SBOM). The job "Open alerts" fails while CodeQL or OSV-Scanner has an open finding. `security-ok` passes only if all pass. |
| `scorecard.yml` | Each push to `main`, and each Monday | The OpenSSF Scorecard of the repository |
| `zap.yml` | Each Monday | OWASP ZAP reads the live site and reports weak headers |
| `live.yml` | Each Monday | Builds the `main` branch and compares each file with the live site |
| `pictures.yml` | By hand | Draws the reference pictures again |
| `dependabot-merge.yml` | A pull request of Dependabot | Turns on auto-merge for patch and minor versions |

Each action has a full commit hash, each job has only the permissions that it needs, and no job keeps credentials without a reason. `actionlint` and `zizmor` check these rules.

`.zap/rules.tsv` lists the findings of ZAP that are decisions of the project, each with its reason.

The check of `live.yml` does two things. It finds a change that the host makes to a file, and it shows that the build is reproducible. The builder of Cloudflare and the runner of GitHub build the same commit, and the files must be the same.

## Dependencies

- `pnpm run check:licences` fails if a package has a licence that the project does not accept. `scripts/licences.ts` has the list and the reasons.
- pnpm installs the packages. `packageManager` in `package.json` names the version and its hash. The project uses pnpm 10, not pnpm 12. The dependency graph of GitHub cannot read the lockfile of pnpm 12 yet. Without it, Dependabot alerts and the review of new dependencies stop.
- Lighthouse brings Sentry for its error reports, and a part of Sentry has the FSL, which is not an open-source licence. The project sends no error reports, so `pnpm.overrides` in `package.json` removes `@sentry/node`.
- Dependabot asks for new versions each Monday. A version must be seven days old, because a bad release is often removed in that time.
- Patch and minor versions come in one pull request. It merges itself when `ci-ok` and `security-ok` pass.
- A major version waits for a person.

## Settings of the repository

An administrator runs one command one time: `sh scripts/repository-settings.sh`. The command needs the GitHub CLI.

| Setting | Value |
| --- | --- |
| Merges | Squash only; the title of the pull request is the commit message; a merged branch goes away |
| Auto-merge | On |
| Reports of vulnerabilities | Private reports are on |
| Secrets | GitHub stops a push that has a secret |
| Rule of the `main` branch | No deletion, no forced push, a straight history, a pull request for each change, and the checks `ci-ok` and `security-ok` |

The owner approves each change of the files in `.github/CODEOWNERS`: the rules, the legal texts and these settings. An administrator can go past the rule of the `main` branch. `.github/rulesets/main.json` holds the rule.

## The badge of OpenSSF Best Practices

The project has the passing badge: <https://www.bestpractices.dev/projects/17324>. That page keeps the answers of the project to the 67 criteria of the badge. An answer names a fact of this repository: a file, a workflow or a limit. When such a fact changes, the owner changes the answer on that page.

The form reads the list of files of the repository at each save. It finds a licence only in a file with the name `LICENSE` or `COPYING`.

## The checks that only a person can do

Do these checks before an important talk and after a large change.

1. Open the deck on the projector in full screen and go through all slides with the clicker.
2. Go through the deck and the manual with the keyboard only.
3. Listen to the first slide and one chapter of the manual with a screen reader.
4. Zoom the browser to 400 % and read one slide and one chapter.
5. Turn on "reduce motion" in the system and look at each slide.
6. Turn off the network after the first load and go through the deck.
7. Print one PDF of the manual and read its contents page. Open one PDF of the deck and look at each page.

## Faults and their gates

Each fault that a person or a scanner found has a gate now (AGENTS.md, rule 5 of "How we decide"). The table keeps the lesson of each fault.

| Fault | Cause | Gate |
| --- | --- | --- |
| Czech letters came from a font of the system | Two font families: a letter that the first family does not have went to its fallback | `fonts.spec.ts`; the font test of the PDF files in `pdf.test.ts` |
| The card on slide 3 turned over | The script measured the turned card, so each frame turned it more | `tilt.test.ts` and `properties.test.ts`: a limit for each pointer and each box |
| The bar of a phone had a different colour from the page during a change of slide | A gradient cannot change in a transition. The first repair gave the bar a second transition, and its test only asked if that transition was there | `navigation.spec.ts` stops all transitions in the middle of a change and compares the two colours. The bar now changes with the same property, time and curve as the page |
| A swipe never worked on a real phone | The browser took each touch for a scroll, and the script never saw the end of the swipe. The test made its own pointer events | `navigation.spec.ts` sends a real touch through the input of Chromium |
| The line of slide 5 showed through a stop, and it stood alone before the stops | Each stop faded in over a line that was there from the start | `design.spec.ts`: the line grows out of the main stop, and no stop is transparent |
| A link to a later slide showed the first slide for a moment | The script of the deck opened the slide of the link after the first paint | `navigation.spec.ts` and `opening.test.ts` |
| The stories of slide 7 jumped | Each story rose from below, and the frame of the screen changed its height | `stories.spec.ts`: the frames keep their size and place |
| Screens of slide 7 were wider than the column of a phone | A badge, a text and a button in one row | `design.spec.ts`: no text passes the column of a slide |
| A reference picture showed an old slide | The comparison accepts a small number of pixels, and the workflow rewrote only the pictures that failed | `pictures.yml` draws each picture again |
| Two findings of CodeQL stayed open for two weeks | A finding goes to the Security tab, and no check failed | The job "Open alerts" in `security.yml` |
| Comments over several lines were text for the writing rules | The pattern for a comment did not match a line break | `ste.test.ts` |
| A second one-letter word kept an ordinary space | The Czech rule took the space before the word | `typeset.test.ts` and `properties.test.ts`: a second run changes nothing |
| A repair of a script made the PDF of the deck look old | The signature of the deck read the code of the scripts | `signature.ts` leaves the scripts out |
| Firefox printed an empty page after each slide | The unit of the print form was 3.78 pixels. Firefox rounded it up, so each slide was higher than its page | `print.spec.ts` prints the deck in Firefox and counts the pages; a page is a whole number of pixels |
| A test checked a slide that is gone | The id of the slide changed, and the test passed with no element | `navigation.spec.ts` checks the second slide |
| The reading of DPO and each 404 went out without the HTTPS-only header | The site moved to Cloudflare. Its headers file is for files only, and the Worker sent its own headers | `headers.test.ts` compares each answer of the Worker with the headers file; the ZAP scan of each week |
| Cloudflare added a script and four meta elements to each live page | Web Analytics and Search for Agents were on for the full domain. They change a page on its way to a visitor, and no test reads the live pages. The policy of the page stopped the script | `live.yml` compares each file of the live site with the build; `live-site.test.ts` |
| The form of the OpenSSF badge found no licence | The file had the name `LICENCE.md`. The form looks only for a file with the name `LICENSE` or `COPYING` | `licences.test.ts`: the name of the file, and each link to it |
