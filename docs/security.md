# Security

This document gives the reasons why the site is secure enough for its job. It names what the site protects, where trust ends, which attacks are possible and what stops each of them. Each claim names a file, a test or a workflow, so a reader can check it.

[`SECURITY.md`](../SECURITY.md) tells how to report a vulnerability. [`docs/architecture.md`](architecture.md) tells how the parts of the site work together.

## What the site is

The site is a set of static files and one server function. The files are the deck, the manual, their PDF files and the texts for programs. The server function gives one small JSON object: how full the vehicles of DPO are.

The site has no accounts, no forms, no database and no secret. It keeps no data of a visitor. All of its content and all of its code are public.

## What you can expect

| You can expect | Why |
| --- | --- |
| The page that you get is the page that the `main` branch built | The build is reproducible, and `live.yml` compares each file of the live site with the build once a week |
| A page runs only the scripts and the styles of the build | Each page has a content policy with a hash for each script and each style (`astro.config.ts`, `security.spec.ts`) |
| The site sets no cookie, stores nothing in your browser and asks no other site for a file | The pages have no such code. A browser test fails on a request to another site (`watchPage` in `tests/e2e/support.ts`) |
| The connection uses HTTPS, and your browser does not go back to HTTP | `Strict-Transport-Security` for two years (`public/_headers`, `api/occupancy.ts`, `headers.test.ts`) |
| No other site can show a page in a frame | `frame-ancestors 'none'` and `X-Frame-Options: DENY` (`public/_headers`, `headers.test.ts`) |
| The deck works when the server function or the dashboard of DPO fails | The deck then uses a stored reading (`src/data/occupancy.ts`, `live.spec.ts`) |

Do not expect these things:

- Protection from the host. Cloudflare serves the site, and it sees each request, as each host does. It keeps a log of each request to the server function for a few days.
- Protection from GitHub. It keeps the code and runs the checks.
- A site that is always there. Volunteers run the site, and it has one host.
- Secrecy. The site has nothing secret.

## Where trust ends

Data crosses a boundary at each row of this table. The site does not trust what comes in.

| Boundary | What comes in | What the site does with it |
| --- | --- | --- |
| A browser and the files | A request for an address | Cloudflare gives a file or the answer 404. No code of the project reads the request |
| A browser and the server function | A request for `/api/occupancy` | The function reads the path only. The query, the method, the headers and the body change nothing (`api/occupancy.ts`) |
| The server function and the dashboard of DPO | The list of vehicles, as JSON | `summarise` keeps four sums and the time. It refuses a list with a wrong shape (`src/lib/occupancy.ts`, `occupancy.test.ts`) |
| The script of the deck and the server function | The reading, as JSON | `isOccupancy` checks the shape. A wrong answer gives the stored reading (`src/scripts/deck/live.ts`, `live.spec.ts`) |
| A page and its address | The number of a slide after `#` | The script reads a whole number and uses it only if a slide has that number (`src/scripts/deck/deck.ts`, `navigation.spec.ts`) |
| A page and an agent of the browser (WebMCP) | The input of a tool | A tool accepts a whole number in its range only. One tool changes the slide, and the other tools only read (`src/lib/tools.ts`, `tools.test.ts`) |
| A contributor and the repository | A pull request | The workflows hold no secret, and each job has only the permissions that it needs. The owner approves each change of the files in `CODEOWNERS` |
| Other people's code and the build | The packages and the GitHub actions | A lockfile with a hash for each package, a full commit hash for each action, a review of each new package, and OSV-Scanner (`security.yml`) |
| The build and the live site | The files in `dist` | Cloudflare builds the `main` branch itself. `live.yml` makes a second build and compares the two |

## Attacks and what stops them

| Attack | What stops it |
| --- | --- |
| A script of an attacker runs in a page | No text of a visitor or of another site becomes HTML. No script reads HTML from a string, and each `set:html` in a component takes a constant of the build. The content policy stops a script without a hash, and it takes no HTML and no script from a string (Trusted Types): `security.spec.ts` tries each of them. CodeQL and Semgrep read each change |
| Another site puts a page in a frame and takes a click | `frame-ancestors 'none'` and `X-Frame-Options: DENY` |
| A person in the network reads or changes the traffic | HTTPS only, with TLS 1.2 at least. The browser keeps the HTTPS rule for two years. The ZAP scan of each week reads the headers of the live site |
| A request makes the server function ask a host of the attacker | The address of the dashboard is a constant, and the function uses no part of the request for it. The flag `global_fetch_strictly_public` in `wrangler.json` stops a request to a private address |
| Many requests make the server function load the dashboard of DPO | Cloudflare keeps each answer for 60 seconds under one key, with or without a query. So the dashboard gets one request a minute at most (`occupancy.test.ts`) |
| The dashboard sends wrong data, or it is slow | Only four sums and the time leave the function, and the page checks them again. The function waits 5 seconds, and then it gives the stored reading |
| A package or an action brings bad code | `pnpm install --frozen-lockfile` installs only what the lockfile names. Dependabot, OSV-Scanner and the review of new packages report a known vulnerability. No package sends its code to a browser: the pages run only the scripts of this repository |
| A change with a weakness reaches the `main` branch | CodeQL, Semgrep, the strictest TypeScript, ESLint and the tests run for each change. `ci-ok` and `security-ok` pass only if all jobs pass |
| A workflow gives a token to code of a stranger | No workflow uses `pull_request_target`, and each job names its permissions. One job keeps its credentials, because it pushes the reference pictures. `zizmor` and `actionlint` check each workflow file |
| The host changes a page on its way to a visitor | `live.yml` compares each file of the live site with the build |

## Design principles

The project applies the eight design principles of Saltzer and Schroeder.

| Principle | In this project |
| --- | --- |
| Keep the design simple and small | Static files and one short server function. No database, no accounts and no UI framework |
| Refuse by default | The content policy starts with `default-src 'none'`. The server function gives 404 for each address but one. Each workflow starts with `permissions: {}` |
| Check each access | Cloudflare adds the headers to each file. The server function checks the path of each request, and its store has one key |
| Do not depend on a secret design | All code, all rules and this document are public. Nothing in the site is secret |
| Ask for more than one condition | The rule of the `main` branch asks for a pull request and for the checks `ci-ok` and `security-ok`. A change of the rules also needs the approval of the owner. [`docs/quality.md`](quality.md) tells how the owner turns the rule on |
| Give each part the least privilege | The Worker has no storage and no secret. A page can connect to its own address only (`connect-src 'self'`). The permissions policy gives a page no sensor, camera or microphone |
| Share as little as possible | Cloudflare serves the files without the code of the Worker (`run_worker_first` names one address). A page shares its process with no other site (`Cross-Origin-Opener-Policy`) |
| Make the secure way the easy way | A visitor has nothing to accept and nothing to sign in to. A contributor runs one command for all checks: `pnpm run check` |

## Common weaknesses

The table goes through the OWASP Top 10 of 2021.

| Weakness | In this project |
| --- | --- |
| Broken access control | The site has no private content and no roles |
| Cryptographic failures | The code does no cryptography. Cloudflare gives HTTPS, and the headers file keeps a browser on it |
| Injection | No database and no shell. No input becomes HTML. The content policy stops a script without a hash, and it takes no HTML from a string |
| Insecure design | This document. The site takes one input from a visitor: an address |
| Security misconfiguration | The headers are in one file with a test for each header. ZAP reads the live site each week |
| Vulnerable and outdated components | Dependabot, OSV-Scanner and the review of new packages. The job "Open alerts" fails while a finding is open |
| Identification and authentication failures | The site has no accounts |
| Software and data integrity failures | A lockfile, a commit hash for each action, a reproducible build, and the check of the live site |
| Security logging and monitoring failures | Cloudflare keeps the log of the server function for a few days. Each failed workflow is visible in the Actions tab of the repository |
| Server-side request forgery | The server function asks one constant address |

## What is left

- One person maintains the project ([`GOVERNANCE.md`](../GOVERNANCE.md)). The accounts of that person at GitHub and at Cloudflare are the way into the project. No second person reviews a change of the owner.
- The settings of the domain at Cloudflare are not in the repository. The checks of the live site see their effect on a file and on a header, and no more.
- The project trusts GitHub, Cloudflare and the packages that the lockfile names.
