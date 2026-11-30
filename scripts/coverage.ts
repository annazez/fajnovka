/**
 * Measures how much of the page scripts runs in the browser tests. The check fails below the limits.
 * The unit tests cannot measure these scripts, because they need a browser.
 *
 * The command builds the site without minified scripts and with a map from each built script to its source.
 * Then it runs the browser tests in the two Chromium projects. Each test writes which code ran, and this script
 * adds the files up for each source file.
 *
 * Use: `pnpm run test:coverage`
 */
import { execFileSync } from 'node:child_process';
import { readFile, readdir, rm } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { parse } from 'acorn';
import { convert } from 'ast-v8-to-istanbul';

/** Each test of the coverage run writes one file into this folder (`tests/e2e/support.ts`). */
const FOLDER = 'coverage/browser';
const BUILD = 'dist/_astro';
/** Only Chromium can tell which code ran. The two projects are the stage and the phone. */
const PROJECTS = ['chromium', 'phone-chromium'];
/** The least share of the page scripts that the browser tests run, in per cent. */
export const LIMITS = { statements: 90, branches: 80 } as const;

/** How often each statement, each arm of each branch and each function of one source file ran. */
export interface Counts {
  s: Record<string, number>;
  b: Record<string, number[]>;
  f: Record<string, number>;
}

/** The map from a built script to its source files, as the build writes it. */
type SourceMap = NonNullable<Parameters<typeof convert>[0]['sourceMap']>;

/** One script as a test saw it: its code, and the counts of Chromium for the ranges of the code. */
interface Seen {
  source: string;
  functions: Parameters<typeof convert>[0]['coverage']['functions'];
}

/**
 * The file with the map of a built script. The build writes its name into the last line of the script.
 * The name is a plain file name: the measurement reads it from the folder of the build only.
 */
export function mapOf(code: string): string | undefined {
  return /\/\/# sourceMappingURL=([\w.-]+\.map)\s*$/.exec(code)?.[1];
}

/**
 * True for a source file that this check measures: a script of a page.
 * The unit tests already hold the pure code in `src/lib` at 100 per cent, and a browser runs only a part of it.
 */
export function isPageScript(file: string): boolean {
  return file.startsWith('src/') && !file.startsWith('src/lib/');
}

/** Adds the counts of one run to the counts so far. The two have the same keys, because they come from one build. */
export function add(sum: Counts | undefined, next: Counts): Counts {
  if (!sum) return next;
  const plus = (a: Record<string, number>, b: Record<string, number>): Record<string, number> =>
    Object.fromEntries(Object.entries(b).map(([key, count]) => [key, count + (a[key] ?? 0)]));
  return {
    s: plus(sum.s, next.s),
    f: plus(sum.f, next.f),
    b: Object.fromEntries(
      Object.entries(next.b).map(([key, arms]) => [key, arms.map((count, arm) => count + (sum.b[key]?.[arm] ?? 0))]),
    ),
  };
}

/** How many statements and branch arms ran, and how many there are. */
export function sharesOf(files: Counts[]): Record<keyof typeof LIMITS, { ran: number; all: number; percent: number }> {
  const share = (counts: number[]) => {
    const ran = counts.filter((count) => count > 0).length;
    // A file without a branch has run all of its branches.
    return { ran, all: counts.length, percent: counts.length === 0 ? 100 : (100 * ran) / counts.length };
  };
  return {
    statements: share(files.flatMap(({ s }) => Object.values(s))),
    branches: share(files.flatMap(({ b }) => Object.values(b).flat())),
  };
}

/** The limits that the shares do not reach, as lines for a person. */
export function shortfalls(shares: ReturnType<typeof sharesOf>): string[] {
  return (Object.keys(LIMITS) as (keyof typeof LIMITS)[])
    .filter((kind) => shares[kind].percent < LIMITS[kind])
    .map(
      (kind) =>
        `The browser tests run ${shares[kind].percent.toFixed(1)} % of the ${kind} of the page scripts. The limit is ${LIMITS[kind]} %.`,
    );
}

/** Runs a command of pnpm with the pnpm that runs this script, and shows its output. */
function pnpm(args: string[], env: Record<string, string>): void {
  const own = process.env.npm_execpath;
  const [command, first] = own?.includes('pnpm') === true ? [process.execPath, [own]] : ['pnpm', []];
  execFileSync(command, [...first, ...args], { stdio: 'inherit', env: { ...process.env, ...env } });
}

/** The counts of each measured source file, from the files that the tests wrote. */
export async function measure(): Promise<Map<string, Counts>> {
  const root = process.cwd();
  const result = new Map<string, Counts>();
  const trees = new Map<string, ReturnType<typeof parse>>();
  const maps = new Map<string, SourceMap>();
  for (const name of await readdir(FOLDER)) {
    for (const { source, functions } of JSON.parse(await readFile(join(FOLDER, name), 'utf8')) as Seen[]) {
      const map = mapOf(source);
      if (map === undefined) continue;
      let sourceMap = maps.get(map);
      if (!sourceMap) {
        sourceMap = JSON.parse(await readFile(resolve(BUILD, map), 'utf8')) as SourceMap;
        maps.set(map, sourceMap);
      }
      let ast = trees.get(source);
      if (!ast) {
        ast = parse(source, { ecmaVersion: 'latest', sourceType: 'module', locations: true });
        trees.set(source, ast);
      }
      const url = pathToFileURL(resolve(BUILD, map.replace(/\.map$/, ''))).href;
      const files = await convert({ code: source, ast, sourceMap, coverage: { url, functions } });
      for (const [path, counts] of Object.entries(files)) {
        // The script block of a component has the name of its file and a query. The file name is enough.
        const file = relative(root, path.startsWith('file:') ? fileURLToPath(path) : path)
          .replaceAll('\\', '/')
          .replace(/\?.*$/, '');
        if (isPageScript(file)) result.set(file, add(result.get(file), counts));
      }
    }
  }
  return result;
}

if (import.meta.main) {
  await rm(FOLDER, { recursive: true, force: true });
  pnpm(['run', 'build:test'], { COVERAGE: '1' });
  pnpm(['exec', 'playwright', 'test', ...PROJECTS.flatMap((project) => ['--project', project])], {
    COVERAGE_FOLDER: FOLDER,
  });
  const files = await measure();
  for (const [file, counts] of [...files].sort(([a], [b]) => a.localeCompare(b))) {
    const { statements, branches } = sharesOf([counts]);
    console.log(
      `${statements.percent.toFixed(1).padStart(5)} % of ${String(statements.all).padStart(3)} statements, ` +
        `${branches.percent.toFixed(1).padStart(5)} % of ${String(branches.all).padStart(3)} branches  ${file}`,
    );
  }
  const shares = sharesOf([...files.values()]);
  const failed = shortfalls(shares);
  console.log(
    `Page scripts: ${files.size} files, ${shares.statements.ran} of ${shares.statements.all} statements ` +
      `(${shares.statements.percent.toFixed(1)} %), ${shares.branches.ran} of ${shares.branches.all} branches ` +
      `(${shares.branches.percent.toFixed(1)} %).`,
  );
  for (const line of failed) console.error(line);
  process.exitCode = failed.length === 0 ? 0 : 1;
}
