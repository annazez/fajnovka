/**
 * Worker of Cloudflare: one reading of how full the vehicles of DPO are.
 *
 * GET /api/occupancy gives a small JSON object (see `Occupancy`). It has no parameters.
 * Cloudflare serves the files of the site without the Worker (see wrangler.json). It calls the Worker for this address,
 * and for an address with no file. Such an address gets 404.
 * The Worker asks the public dashboard of DPO for its vehicle list and keeps only four sums.
 * It keeps each answer for one minute, and it runs in one place near Frankfurt. So the dashboard gets one request a minute at most.
 * If the dashboard does not answer, the Worker gives the stored snapshot, marked `live: false`.
 */
import { snapshot } from '../src/data/occupancy.ts';
import { summarise, type Occupancy } from '../src/lib/occupancy.ts';

const FEED = 'https://dashboard.dpo.cz/api/server';
const QUERY = {
  endpoint: 'transport/vehicle/list?page=dashboard&withTripId=1&vehicleStates=ride',
  apiMethod: 'GET',
  data: {},
  host: null,
};
const TIMEOUT = 5000;
/** The one address of the Worker. */
const PATH = '/api/occupancy';
/** How long Cloudflare keeps an answer, in seconds. */
const KEEP = 60;
/**
 * The headers of each answer of the Worker. Cloudflare adds the headers of `public/_headers` to a file only,
 * so the Worker sends the two that an answer without a page needs. A test compares the first with that file.
 */
const HEADERS = {
  'strict-transport-security': 'max-age=63072000; includeSubDomains',
  'x-content-type-options': 'nosniff',
};

async function read(): Promise<Occupancy> {
  const response = await fetch(FEED, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'user-agent': 'fajnovka (https://github.com/annazez/fajnovka)' },
    body: JSON.stringify(QUERY),
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!response.ok) throw new Error(`The feed answered ${response.status}.`);
  return summarise(await response.json(), new Date());
}

export default {
  async fetch(request: Request): Promise<Response> {
    const address = new URL(request.url);
    if (address.pathname !== PATH) {
      return new Response('Not found.', {
        status: 404,
        headers: { ...HEADERS, 'content-type': 'text/plain; charset=utf-8' },
      });
    }
    // The Worker reads only the host and the path from the request. Each query and each method gets the same stored
    // answer, so a request with a new query cannot get past the store to the dashboard.
    const key = new URL(PATH, address).href;
    const store = await caches.open('occupancy');
    const stored = await store.match(key);
    if (stored) return stored;

    const reading = await read().catch((error: unknown) => {
      // The log of Cloudflare keeps this line, so a person can see why the deck shows the snapshot.
      console.warn(`The feed of DPO failed, so the answer is the snapshot: ${String(error)}`);
      return snapshot;
    });
    const answer = Response.json(reading, {
      headers: {
        ...HEADERS,
        'cache-control': `public, max-age=0, s-maxage=${KEEP}`,
        'x-robots-tag': 'noindex, nofollow',
      },
    });
    await store.put(key, answer.clone());
    return answer;
  },
};
