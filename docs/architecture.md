# Architecture

The site is a set of static pages with one small server function. [Astro](https://astro.build) builds the pages. The browser gets plain HTML, CSS and a small amount of TypeScript, with no UI framework.

## The parts

| Part | Job | Where |
| --- | --- | --- |
| Deck | The pitch: eight slides on one page | `src/pages/index.astro`, `src/pages/cs/index.astro` |
| Manual | The full proposal: one page and one PDF for each language | `src/pages/manual/`, `src/pages/cs/manual/`, `public/manual/` |
| Files for programs | The same content for AI agents | `src/pages/llms.txt.ts`, `manual.md.ts`, `openapi.json.ts`, `.well-known/` |
| Server function | One reading of how full the vehicles of DPO are | `api/occupancy.ts` |

English is the default language and has no prefix. Czech is at `/cs/`. Each page has the same structure in the two languages.

## One source for each thing

Each fact of the site has one home. All other places read it from there.

| Thing                                     | Home                                              |
| ----------------------------------------- | ------------------------------------------------- |
| A number of the deck, with its source     | `src/data/numbers.ts`                             |
| A text of the deck, and the speaker notes | `src/i18n/en.ts`, `src/i18n/cs.ts`                |
| A chapter of the manual                   | `src/content/manual/<language>/<order>-<name>.md` |
| The data of a chart                       | `src/data/model.ts`                               |
| A story of slide 7                        | `src/i18n/stories.ts`                             |
| The tram scene: lines, stops and trams    | `src/data/scene.ts`                               |
| A colour, a font, a line weight           | `src/styles/tokens.css`                           |
| The address of the site                   | `src/data/site.ts`                                |

A text refers to a number as `{key}` or `{key:format}`. `src/lib/format.ts` puts the number in, in the format of the language. `src/lib/typeset.ts` then adds the non-breaking spaces.

## The deck

`src/components/Deck.astro` holds the list of slides: the list sets the order of the pitch. Each slide is one file in `src/slides/` with its layout, its styles and its script.

All eight slides are in the page from the start. The first slide is visible in the HTML, so the page shows content before a script runs. The scripts in `src/scripts/deck/` then make the page a deck.

| File            | Job                                                                      |
| --------------- | ------------------------------------------------------------------------ |
| `deck.ts`       | Shows one slide, keeps the slide number in the address, sends the events |
| `input.ts`      | Keys, clicker, swipe, and the pointer that rests                         |
| `motion.ts`     | The switch that pauses all loops                                         |
| `scene.ts`      | Starts and stops the script of a slide                                   |
| `notes.ts`      | The speaker text and the timer                                           |
| `fullscreen.ts` | Full screen, and a screen that stays awake                               |
| `live.ts`       | Asks the server function for the reading of DPO                          |
| `tools.ts`      | The tools of the deck for an AI agent                                    |

On a touch screen, a swipe to the side changes the slide. The rule `touch-action: pan-y pinch-zoom` on the deck gives the script the moves to the side. The browser keeps the moves up and down, which scroll a long slide on a phone, and the zoom.

A slide never calls the deck. It listens to events: `slide:enter` and `slide:leave` on the slide, `deck:change` and `deck:motion` on the deck. Thus the order of the scripts on the page does not matter.

A link to a later slide, such as `/#5`, must not show the first slide for a moment. The first script of the page (`src/lib/opening.ts`) runs before the deck exists. It hides the deck until `deck.ts` has opened the slide of the link, with no transition. If the deck does not start, the page shows itself after 3 seconds. The page carries this script inline, and `astro.config.ts` adds its hash to the content policy.

## The tram scene

The first slide shows two tram lines. The scene has three layers.

1. `src/data/scene.ts` gives the lines, the stops and the trams for each layout.
2. `src/lib/scene.ts` turns them into time intervals: when a tram moves, when a passenger waits, boards and leaves.
3. `src/scripts/scenes/title.ts` turns the intervals into animations of the browser.

The first two layers are pure functions with unit tests. `src/lib/path.ts` gives the geometry of a line as numbers, so the script asks the browser for no layout work. The script builds the scene in three short tasks, so the page stays free for the visitor.

Only `transform` and `opacity` change, so the browser can run the scene off the main thread. With reduced motion, the scene shows one still picture: a tram at the stop where the two lines meet.

The trams are about as full as the real vehicles of DPO at this minute. The page asks its own server function, never a third party. If the function does not answer, the scene uses a stored reading.

## The stories

Slide 7 shows one story at a time: a person, a place of Ostrava, and what Fajnovka or Fajnappka changed. The sketch of the application next to it shows the screen of the same story: an offer, an event, a ranking or a gift.

1. `src/i18n/stories.ts` gives the stories in the two languages, with the values of their screens.
2. `src/lib/stories.ts` says which story comes after a step and which places the line with stops shows.
3. `src/scripts/scenes/stories.ts` shows the next story after `STORY_TIME`, while motion runs. The two buttons of the card step to the story before or after it. After a step, the reel waits until the play button starts it again.

Without motion, the slide shows the first story. Each visit of the slide starts with it. The print form shows the first three stories: the next section tells why.

The card, the frame of the screen and each stop of the line are stacks. The parts of a stack share one cell of a grid, and one part shows at a time. So the frames and the stops keep their size and their place.

The script only says which part shows. While motion runs, the styles make the change. The old part goes out in `--fade`, and then the new part comes in at the same place. Nothing moves up or down.

While the reel runs, a screen reader does not read each new story. After a step or a pause, the list of stories is a live region, so a screen reader reads the story that the person chose.

## The print form of the deck

`src/styles/print.css` makes the print form: one page of 8 × 4.5 inches for each slide. That is 768 × 432 pixels, so 1rem is 4 pixels, and each slide keeps the layout of the stage. The unit is a whole number of pixels, so no browser engine rounds it. Each slide takes the white theme and shows its last state. The controls, the speaker text and all motion stay out. The flow layout is for screens only, so paper always gets the stage.

On paper, the card of slide 3 is a flat drawing with an outline. It has no shine and no shadow, and it does not lean in space.

On paper, the first slide has one large tram pictogram on its light line. A still picture has no motion, and the small trams of the scene do not tell a reader what they are.

On paper, slide 7 shows the first three stories, each one at a stop of an upright line. A page cannot change, and one story does not show that the slide has many. The line goes on below the last stop, because more stories follow. The stories take the small size there, because three stories of body size do not fit the page. The sketch shows the screen of the first story.

Before a browser prints, the script of slide 7 goes back to the first story. So the three places of the line are the places of the three stories.

1. The print button in the control bar opens the print dialog of the browser. Ctrl+P gives the same pages.
2. `pnpm run deck:pdf` prints each language in Chromium to a PDF in `public/deck/`.
3. The script stores a signature of the printed deck in `src/data/deck-pdf.json`. A browser test compares it with the deck of today.
4. A browser test prints the deck in Firefox too, and counts the pages. Playwright cannot print in Firefox, so `tests/e2e/firefox-print.ts` speaks to Firefox directly.

The last slide has a QR code with the address of the deck in its language. `src/lib/qr.ts` draws it from the matrix of the package `qr`, with a quiet zone of four modules. A unit test reads the code back. A phone shows no code: it already shows the site.

## The manual

1. A chapter is one Markdown file for each language. `src/content.config.ts` checks its title and its place.
2. The Markdown processor uses `src/lib/markdown.ts`. The plugin sets the typography, draws the charts and puts each table in a frame.
3. `src/lib/figures.ts` draws a chart as SVG from the data in `src/data/model.ts` and `src/data/numbers.ts`.
4. `src/components/Manual.astro` builds the page: cover, contents and chapters.
5. `pnpm run manual:pdf` prints the page of each language to a PDF in `public/manual/`.

The PDF script builds the site again, without the content that Astro stored. Thus a change of a typography rule or of a chart reaches each chapter. The script then prints each language two times. The first print shows on which page each chapter starts. The second print has these page numbers in the contents.

The script also stores a signature of the printed page in `src/data/manual-pdf.json`. A browser test compares the signature with the page of today. Thus nobody can change the manual and forget the PDF.

## The files for programs

`src/lib/agents.ts` and `src/lib/tools.ts` make all files for AI agents from the same texts and data as the pages. A program never gets a second copy of a text that a person wrote by hand.

| File                          | Content                                         |
| ----------------------------- | ----------------------------------------------- |
| `/llms.txt`                   | A guide to the site                             |
| `/manual.md`, `/cs/manual.md` | The manual as one Markdown text                 |
| `/openapi.json`               | The description of the server function          |
| `/.well-known/ard.json`       | The catalogue of these resources                |
| JSON-LD in each page          | What the page is                                |
| WebMCP tools                  | Actions on the page for an agent in the browser |

## Previews of shared links

Each page gives the data of the Open Graph protocol: the title, the description, the address and a picture. A chat app, an e-mail program or a social network uses this data to show a card for a link. The picture is the first slide in the language of the page, 1200 × 630 pixels (`public/share/`). `pnpm run share:image` makes it, and a test fails if the first slide changed after the last picture.

## The server function

`api/occupancy.ts` is a Worker of Cloudflare. It asks the public dashboard of DPO for the list of vehicles and keeps only four sums. It has no parameters. It reads only the host from the request.

The Worker runs only for `/api/occupancy` and for an address with no file, which gets 404. Cloudflare serves each file of the site without it. A placement hint in `wrangler.json` keeps the Worker in one data centre near Frankfurt, in the European Union. That data centre keeps each answer for one minute, for each query, so the dashboard of DPO gets one request in a minute at most. If the dashboard does not answer, the Worker gives the stored reading from `src/data/occupancy.ts`.

## Security and privacy

[`docs/security.md`](security.md) gives the reasons why these measures are enough: the boundaries of trust, the attacks and what stops each of them.

- The site sets no cookie, has no analytics and loads nothing from another site.
- Each page has a content policy with a hash for each script and each style of the build. `astro.config.ts` sets it. The one inline script that the build does not make, the first script of a deck page, gets its hash from the same text.
- The same policy asks for Trusted Types: a script cannot make HTML or a script from a string without a policy for it. The site has no such policy.
- `public/_headers` adds the headers that a page cannot set: no frames, HTTPS only, no referrer, no access to sensors. It also sends the token of the WebMCP origin trial of Chrome. The token is public, and it is valid for the address of the site only.
- Cloudflare uses that file for a file only. The Worker sends the HTTPS rule and the content type rule with each of its answers, and a test compares them with the file.
- People and programs can read each page, and search engines can list the site.
- Cloudflare keeps a log of each request to the Worker for a few days (Workers Logs, `observability` in `wrangler.json`). The log of a failed reading of DPO tells why it failed. The static files have no such log.

A static host cannot make a header with hashes for each page, so the policy is in the page.

The settings of the zone `annazez.com` at Cloudflare are not in the repository. The zone always uses HTTPS, with TLS 1.2 at least. Browsers send no network error reports (NEL) to Cloudflare. A browser keeps a file only as long as its own header permits (Browser Cache TTL: respect existing headers). The build of Cloudflare sets `WRANGLER_SEND_METRICS=false`.

Cloudflare must change no page on its way to a visitor. So Web Analytics, Search for Agents, Bot Fight Mode and Zaraz stay off for this site: each of them adds elements to a page. A setting of the zone applies to each site of the domain, and the repository cannot see it. So the workflow `live.yml` builds the `main` branch once a week and compares each file with the live site (`pnpm run test:live`). A page with an added element fails the check.

## Build and deploy

Workers Builds of Cloudflare builds each push to the `main` branch with `pnpm run build:cloudflare`, and then runs `pnpm run deploy`. A failed build does not change the live site. The build is reproducible: one commit gives the same files on each machine, byte for byte. The check of the live site shows it each week, because the builder of Cloudflare and the runner of GitHub are two machines. `wrangler.json` has the settings of the Worker:

| Setting         | Value                        | Why                                                          |
| --------------- | ---------------------------- | ------------------------------------------------------------ |
| `routes`        | `fajnovka.annazez.com`       | The one address of the site                                  |
| `workers_dev`   | `false`                      | No second address on `workers.dev`                           |
| `assets`        | `./dist`, Worker for the API | The static files go out without code                         |
| `placement`     | `aws:eu-central-1`           | The server function runs near Frankfurt, in the EU           |
| `observability` | logs on, traces off          | The errors of the server function are visible for a few days |
| `send_metrics`  | `false`                      | The deploy tool sends no usage data to Cloudflare            |

The old address of the site is `fajnovka.annazez.eu`. A redirect rule of the zone `annazez.eu` sends each request for it to the same path and query at the new address (status 301). So an old link or a printed QR code still opens the site.

`.env.cloudflare` sets `PUBLIC_LIVE_DATA` for this build, so the deck on the live site asks the server function. A build without this setting makes a deck that uses the stored reading only.

`pnpm run build:test` makes the site for the browser tests. In that build, the deck asks for live data, and each test gives the answer.
