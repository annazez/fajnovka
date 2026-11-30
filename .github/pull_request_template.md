## What changes

<!-- One or two sentences. -->

## Why

<!-- The problem of a viewer, a reader or a contributor that this change solves. -->

## Checks

- [ ] The change obeys the rules in `AGENTS.md`.
- [ ] A new function has an automated test, and the test fails without the function.
- [ ] `pnpm run check`, `pnpm run build` and `pnpm run test:unit` are successful.
- [ ] `pnpm run build:test` and then `pnpm run test:e2e` are successful.
- [ ] For a change of a page, a style or a script: `pnpm run test:lighthouse` is successful.
- [ ] For a visible change: I looked at a screenshot at 1920 × 1080 and on a phone.
- [ ] For a change of the design: the workflow "Update the pictures" drew the reference pictures again.
- [ ] For a change of the manual: I ran `pnpm run manual:pdf` and added the PDF files.
- [ ] The texts are in English and in Czech.
