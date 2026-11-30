# Governance

This document tells who decides in the project, who has which role, and what happens if the owner cannot go on.

## How the project decides

The project has one owner, and the owner decides. [`AGENTS.md`](AGENTS.md) gives the principles of a decision in its section "How we decide".

1. A person or an AI agent proposes a change in an issue or in a pull request.
2. A maintainer reviews the change as [`CONTRIBUTING.md`](CONTRIBUTING.md) tells.
3. The owner decides when people do not agree.
4. A change of a rule starts in `AGENTS.md`, in its own pull request, with the reason. The owner approves it.

## Roles

| Role | Who | What the role does |
| --- | --- | --- |
| Owner and maintainer | Anna Zezulka ([@annazez](https://github.com/annazez)) | Decides, reviews each pull request and merges it. Approves each change of the rules, the legal texts and the settings of the repository. Keeps the accounts of the project: the repository at GitHub, and the site and the domain at Cloudflare |
| Authors of the proposal | Anna Zezulka, Richard Albrecht and Jakub Dedek | Made the idea of Fajnovka together. Richard Albrecht and Jakub Dedek give their opinion on the site in words. They do not maintain the repository |
| Contributor | Each person or AI agent with a pull request | Obeys `AGENTS.md` and `CONTRIBUTING.md`, and keeps the copyright of the contribution |

A maintainer has these tasks:

- to answer a report of a vulnerability in 7 days, as [`SECURITY.md`](SECURITY.md) tells,
- to read each issue and each pull request,
- to repair a failed check of the `main` branch or of the live site,
- to keep the documents and the answers of the OpenSSF badge true.

## If the owner cannot go on

Only the owner has access to the repository, to Cloudflare and to the domain. No second person can merge a change, close an issue or publish the site. If the owner stops, nobody can change the repository or the site.

The program code and the documents stay public under the European Union Public Licence 1.2. So each person can copy them and go on with the work. The content keeps its own licence: [`LICENSE-CONTENT.md`](LICENSE-CONTENT.md).
