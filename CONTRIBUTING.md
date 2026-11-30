# How to contribute

Thank you for your help. This guide applies to each person and to each AI agent that changes the repository.

## Before you start

1. Read [`README.md`](README.md): it tells what the site is and what each folder holds.
2. Read [`AGENTS.md`](AGENTS.md): it holds the rules of the project. They apply to all changes.
3. For a large change, open an issue first and tell what problem you want to solve.

The documents in [`docs/`](docs/) give the details.

| Document                                         | Content                                                     |
| ------------------------------------------------ | ----------------------------------------------------------- |
| [`docs/design-system.md`](docs/design-system.md) | Colours, type, layout, pictograms, motion                   |
| [`docs/architecture.md`](docs/architecture.md)   | The parts of the site and how they work together            |
| [`docs/content.md`](docs/content.md)             | The story, the sources and the materials                    |
| [`docs/quality.md`](docs/quality.md)             | The tests, the workflows and the settings of the repository |
| [`docs/security.md`](docs/security.md)           | What the site protects, the attacks and what stops them     |
| [`docs/writing.md`](docs/writing.md)             | The writing rules for documents and commit messages         |

## Set up

Node 22.23.4 or later is necessary.

```sh
corepack enable pnpm
pnpm install
pnpm exec playwright install chromium firefox webkit
pnpm run dev
```

## Make a change

1. Make a branch from `main`.
2. Make the smallest change that solves the problem.
3. Write the texts in English and in Czech.
4. Add a test if the change adds a function, adds a rule or fixes a fault. The test must fail without the change.
5. Run the checks of the next section.
6. Write each commit message as [`docs/writing.md`](docs/writing.md) tells you.
7. Open a pull request and fill in its template.

## Coding standards

A contribution follows these standards. A program checks each of them, and `pnpm run check` runs all the programs.

| Language | Standard | Program |
| --- | --- | --- |
| TypeScript | The sets `strictTypeChecked` and `stylisticTypeChecked` of [typescript-eslint](https://typescript-eslint.io/users/configs), and the strictest settings of the compiler | ESLint, TypeScript |
| Astro | The recommended set of [eslint-plugin-astro](https://ota-meshi.github.io/eslint-plugin-astro/rules/) | ESLint |
| CSS | [stylelint-config-standard](https://github.com/stylelint/stylelint-config-standard), and the design rules of [`AGENTS.md`](AGENTS.md) | Stylelint |
| All files | The format of [Prettier](https://prettier.io), with the settings in `.prettierrc.json` | Prettier |
| Documents and comments | The writing rules in [`docs/writing.md`](docs/writing.md) | `scripts/ste.ts` |
| Commit messages | [Conventional Commits](https://www.conventionalcommits.org) | commitlint |

## Check your change

```sh
pnpm run check
pnpm run test:unit
pnpm run build:test
pnpm run test:e2e
pnpm run test:lighthouse
```

`pnpm test` runs all automated tests in one command: the unit tests, the test build and the browser tests.

CI also runs `pnpm run test:coverage`. It measures how much of the page scripts the browser tests run, and it has a limit. A test file imports `test` and `expect` from `tests/e2e/support.ts`, because that `test` records the measurement.

For a visible change, look at a screenshot of the stage at 1920 × 1080 and of a phone. For a change of the manual, run `pnpm run manual:pdf` and commit the PDF files.

If a check fails, repair the cause. Do not make a check weaker to make it pass.

## The pull request

- The checks `ci-ok` and `security-ok` must pass.
- The owner of the project approves each change of the rules and of the legal texts. [`CODEOWNERS`](.github/CODEOWNERS) lists these files.
- [`GOVERNANCE.md`](GOVERNANCE.md) tells who the maintainers are and who decides.
- A maintainer merges the pull request as one commit. Its title becomes the commit message, so it follows Conventional Commits.

## The review

A maintainer reads each pull request before the merge. The review is on GitHub, in the pull request. A person reads each change of an AI agent in the same way.

The reviewer checks these things:

1. The change solves the problem that the pull request names, and it is the smallest change that does so.
2. The change obeys each rule of [`AGENTS.md`](AGENTS.md).
3. The change has the tests that the rules ask for, and a test fails without the change.
4. The change takes no input without a check. It adds no request to another site and no secret.
5. The project needs each new package, and the licence check accepts it.
6. A visible change has correct screenshots. A change of a slide or of the manual has new PDF files.
7. The documents tell the truth after the change.

A change is acceptable when the two checks pass and the reviewer has no open comment. The reviewer writes each comment in the pull request. The author answers there or with a new commit.

The project has one maintainer today ([`GOVERNANCE.md`](GOVERNANCE.md)). So a change of the maintainer has no second reviewer: the checks and the rules are its review.

## Licence of your contribution

You keep the copyright of your contribution. You give it to the project under the same licences as the rest of the repository.

- Program code and documents: the European Union Public Licence 1.2 ([`LICENSE.md`](LICENSE.md)).
- Content: CC BY-NC-ND 4.0, with the additional permission for the City of Ostrava ([`LICENSE-CONTENT.md`](LICENSE-CONTENT.md)).

Contribute only work that you have the right to give. Name each source.

## Conduct and security

All persons who take part obey the [code of conduct](CODE_OF_CONDUCT.md). Do not report a security problem in a public issue: [`SECURITY.md`](SECURITY.md) tells you what to do.
