/**
 * Compares each file of the built site with the same file of the live site. The live site must be the build of the
 * `main` branch, byte for byte.
 *
 * Cloudflare can change a page on its way to a visitor. Its Web Analytics adds a script, and its Search for Agents
 * adds meta elements. The two were on one time, and no check saw them.
 * The check also shows that the build is reproducible: the builder of Cloudflare and this machine make the same files.
 *
 * Use: `pnpm run build:cloudflare`, then `pnpm run test:live`
 */
import { readFile, readdir } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

import { SITE } from '../src/data/site.ts';

const BUILD = 'dist';
/** Cloudflare reads this file and does not give it to a visitor. */
const NOT_SERVED: ReadonlySet<string> = new Set(['_headers']);
/** Cloudflare adds its script only to a page that a browser asks for. So the check asks as a browser does. */
const BROWSER = {
  'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
};
/** How much of the live file a line shows from the first different byte. */
const EXCERPT = 120;

/** The address of a built file on the site: a folder has the address of its `index.html`. */
export function addressOf(file: string): string {
  return `/${file}`.replace(/\/index\.html$/, '/');
}

/** What a reader of an address gets: the bytes of the file, or the status of an answer without a file. */
export type Read = (address: string) => Promise<Uint8Array | number>;

/** One line for each file that the site does not give, or gives with other bytes than the build has. */
export async function differences(files: ReadonlyMap<string, Uint8Array>, read: Read): Promise<string[]> {
  const lines = await Promise.all(
    [...files].map(async ([file, built]) => {
      const address = addressOf(file);
      const live = await read(address);
      if (typeof live === 'number') return `${address}: the site answers ${live}`;
      const first = live.findIndex((byte, index) => byte !== built[index]);
      if (first === -1 && live.length === built.length) return undefined;
      // A site that gives less than the build has no different byte: the difference starts at its end.
      const start = first === -1 ? live.length : first;
      const excerpt = new TextDecoder().decode(live.subarray(start, start + EXCERPT)).replaceAll(/\s+/g, ' ');
      return `${address}: the build has ${built.length} bytes and the site gives ${live.length}. The first difference is at byte ${start}: ${excerpt}`;
    }),
  );
  return lines.filter((line) => line !== undefined);
}

if (import.meta.main) {
  const files = new Map<string, Uint8Array>();
  for (const entry of await readdir(BUILD, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const file = relative(BUILD, join(entry.parentPath, entry.name)).split(sep).join('/');
    if (!NOT_SERVED.has(file)) files.set(file, await readFile(join(BUILD, file)));
  }
  const found = await differences(files, async (address) => {
    const answer = await fetch(`${SITE}${address}`, { headers: BROWSER, redirect: 'manual' });
    return answer.ok ? new Uint8Array(await answer.arrayBuffer()) : answer.status;
  });
  for (const line of found) console.error(line);
  console.log(
    `Live site: ${files.size} files, ${found.length === 1 ? '1 difference' : `${found.length} differences`}.`,
  );
  process.exitCode = found.length === 0 ? 0 : 1;
}
