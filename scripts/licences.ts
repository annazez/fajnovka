/**
 * Checks the licence of each installed package. pnpm gives the list: `pnpm licenses list --json`.
 * The check fails if a package has no licence, or a licence that this project does not accept.
 *
 * Use: `pnpm run check:licences`, after `pnpm install`
 */
import { execFileSync } from 'node:child_process';

/** Licences that the project does not accept, each with the reason. */
export const DENIED: readonly (readonly [pattern: RegExp, reason: string])[] = [
  [/\bAGPL/i, 'it puts its conditions on a site that people use through a network'],
  [/(?<![A-Z])GPL/i, 'it puts its conditions on the full program (the LGPL is accepted)'],
  [/\bSSPL/i, 'it is not an open-source licence'],
  [/\b(BUSL|BSL-1\.1)/i, 'it is not an open-source licence'],
  [/\bFSL\b/i, 'it is not an open-source licence'],
  [/\bCC-BY-NC/i, 'it does not permit commercial use'],
  [/Commons-Clause/i, 'it does not permit commercial use'],
  [/\bUNLICEN[CS]ED\b/i, 'the package gives no permission to use it'],
  [/\bSEE LICEN[CS]E IN\b/i, 'the licence is not a standard licence, so a person must read it first'],
];

/**
 * The reason why a licence is not accepted. A good licence gives nothing.
 * `MIT OR GPL-3.0` is good: the project takes the alternative that it accepts.
 */
export function licenceProblem(licence: string | undefined): string | undefined {
  if (licence === undefined || licence.trim() === '') return 'the package names no licence';
  const reasons = licence
    .replace(/[()]/g, '')
    .split(/\s+OR\s+/i)
    .map((alternative) => DENIED.find(([pattern]) => pattern.test(alternative))?.[1]);
  return reasons.includes(undefined) ? undefined : reasons[0];
}

/** One package as `pnpm licenses list --json` gives it. pnpm groups the packages by licence. */
interface Listed {
  name: string;
  versions: string[];
  license?: string;
}
export type Listing = Record<string, Listed[]>;

/** The packages of a listing that have a licence problem, as lines of text. */
export function problems(listing: Listing): string[] {
  return Object.values(listing)
    .flat()
    .flatMap(({ name, versions, license }) => {
      // pnpm writes "Unknown" for a package that names no licence.
      const reason = licenceProblem(license === 'Unknown' ? undefined : license);
      return reason === undefined ? [] : [`${name}@${versions.join(', ')} (${license ?? 'no licence'}): ${reason}`];
    });
}

/** The installed packages, by licence. The pnpm that runs this script gives the list. */
export function installedPackages(): Listing {
  const args = ['licenses', 'list', '--json'];
  const pnpm = process.env.npm_execpath;
  const output =
    pnpm?.includes('pnpm') === true
      ? execFileSync(process.execPath, [pnpm, ...args], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
      : execFileSync('pnpm', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return JSON.parse(output) as Listing;
}

if (import.meta.main) {
  const listing = installedPackages();
  const found = problems(listing);
  for (const line of found) console.error(line);
  const total = Object.values(listing).flat().length;
  console.log(`Licences: ${total} packages, ${found.length === 1 ? '1 problem' : `${found.length} problems`}.`);
  process.exitCode = found.length === 0 ? 0 : 1;
}
