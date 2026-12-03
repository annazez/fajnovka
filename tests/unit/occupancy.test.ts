import { afterEach, describe, expect, test, vi } from 'vitest';

import occupancy from '../../api/occupancy.ts';
import { snapshot } from '../../src/data/occupancy.ts';
import { SITE } from '../../src/data/site.ts';
import { demandOf, isOccupancy, shareOf, summarise, type Occupancy } from '../../src/lib/occupancy.ts';

const vehicle = (inside: unknown, technicalCapacity: unknown, apc: unknown = true) => ({
  data: { apc, occupancy: { inside, technicalCapacity } },
});
const reading = (passengers: number, places: number): Occupancy => ({ ...snapshot, live: true, passengers, places });
const NOW = new Date('2026-11-15T13:07:00Z');

describe('reading of the network', () => {
  test('the stored snapshot is a reading with a share of the capacity', () => {
    expect(isOccupancy(snapshot)).toBe(true);
    expect(shareOf(snapshot)).toBeCloseTo(2908 / 24_758, 10);
  });

  test('a summary adds the vehicles that count their passengers', () => {
    const payload = {
      status: 'ok',
      data: [
        vehicle(35, 119),
        vehicle(5, 80),
        vehicle(9, 90, false),
        { data: { apc: true } },
        vehicle(-1, 90),
        vehicle(3, 0),
        vehicle('3', 90),
        null,
      ],
    };
    expect(summarise(payload, NOW)).toEqual({
      live: true,
      time: '2026-11-15T13:07:00.000Z',
      vehicles: 8,
      counted: 2,
      passengers: 40,
      places: 199,
    });
  });

  test('an empty list is a valid reading of a network at night', () => {
    const empty = summarise({ data: [] }, NOW);
    expect(empty).toMatchObject({ vehicles: 0, counted: 0, passengers: 0, places: 0 });
    expect(shareOf(empty)).toBe(0);
  });

  test.each([null, 'text', {}, { data: 'none' }])('a payload without a list of vehicles is an error: %j', (payload) => {
    expect(() => summarise(payload, NOW)).toThrow('no list of vehicles');
  });

  test('the share is never more than the whole', () => {
    expect(shareOf({ passengers: 30, places: 120 })).toBe(0.25);
    expect(shareOf({ passengers: 150, places: 120 })).toBe(1);
  });

  test.each([
    [{ ...snapshot, live: 'yes' }],
    [{ ...snapshot, time: 'tomorrow' }],
    [{ ...snapshot, vehicles: -1 }],
    [{ ...snapshot, places: 1.5 }],
    [{ ...snapshot, passengers: undefined }],
    [null],
    ['{}'],
  ])('a response with a wrong shape is not a reading: %j', (value) => {
    expect(isOccupancy(value)).toBe(false);
  });
});

describe('how busy the scene is', () => {
  test('the reference reading gives the usual scene', () => {
    expect(demandOf(snapshot, snapshot)).toBe(1);
  });

  test('a fuller network gives a busier scene, inside the limits', () => {
    expect(demandOf(reading(150, 1000), reading(100, 1000))).toBeCloseTo(1.5);
    expect(demandOf(reading(900, 1000), reading(100, 1000))).toBe(1.6);
    expect(demandOf(reading(0, 0), reading(100, 1000))).toBe(0.4);
  });

  test('an empty reference changes nothing', () => {
    expect(demandOf(reading(10, 100), reading(0, 0))).toBe(1);
  });
});

describe('GET /api/occupancy', () => {
  afterEach(() => vi.unstubAllGlobals());

  const ADDRESS = `${SITE}/api/occupancy`;

  /** The Worker with a feed that gives this answer, and with an empty store of Cloudflare. */
  const worker = (answer: () => Promise<Response>) => {
    const feed = vi.fn(answer);
    const stored = new Map<string, Response>();
    vi.stubGlobal('fetch', feed);
    vi.stubGlobal('caches', {
      open: () =>
        Promise.resolve({
          match: (key: string) => Promise.resolve(stored.get(key)?.clone()),
          put: (key: string, response: Response) => Promise.resolve(void stored.set(key, response)),
        }),
    });
    const call = async (address = ADDRESS) => {
      const response = await occupancy.fetch(new Request(address));
      return { response, body: (await response.json()) as unknown };
    };
    return { feed, stored, call };
  };
  const good = () => Promise.resolve(Response.json({ data: [vehicle(35, 119)] }));

  test('a good answer of the feed gives a live reading that Cloudflare keeps for a minute', async () => {
    const { feed, stored, call } = worker(good);
    const { response, body } = await call();
    expect(body).toMatchObject({ live: true, vehicles: 1, counted: 1, passengers: 35, places: 119 });
    expect(isOccupancy(body)).toBe(true);
    expect(response.headers.get('cache-control')).toBe('public, max-age=0, s-maxage=60');
    expect(response.headers.get('content-type')).toContain('application/json');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect([...stored.keys()]).toEqual([ADDRESS]);

    const [address, request] = feed.mock.calls[0] as unknown as [string, RequestInit];
    expect(address).toBe('https://dashboard.dpo.cz/api/server');
    expect(request.method).toBe('POST');
    expect(request.signal).toBeInstanceOf(AbortSignal);
  });

  test.each(['/_headers', '/no-page/', '/api/occupancy/'])(
    '%s has no file and gets 404 without a request to the feed',
    async (path) => {
      const { feed } = worker(good);
      const response = await occupancy.fetch(new Request(`${SITE}${path}`));
      expect(response.status).toBe(404);
      expect(response.headers.get('content-type')).toContain('text/plain');
      expect(feed).not.toHaveBeenCalled();
    },
  );

  test('in the minute, each request gets the stored answer, also with a query', async () => {
    const { feed, call } = worker(good);
    const first = await call();
    const second = await call(`${ADDRESS}?again=${String(Date.now())}`);
    expect(second.body).toEqual(first.body);
    expect(feed).toHaveBeenCalledTimes(1);
  });

  test.each([
    ['an error status', () => Promise.resolve(new Response('no', { status: 503 }))],
    ['a network error', () => Promise.reject(new Error('offline'))],
    ['a page that is not JSON', () => Promise.resolve(new Response('<html>'))],
    ['a JSON without vehicles', () => Promise.resolve(Response.json({ status: 'error' }))],
  ])('%s gives the stored snapshot, and the log tells why', async (_, answer) => {
    const log = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { response, body } = await worker(answer).call();
    expect(response.status).toBe(200);
    expect(body).toEqual(snapshot);
    expect(log).toHaveBeenCalledWith(
      expect.stringMatching(/^The feed of DPO failed, so the answer is the snapshot: \S/),
    );
    log.mockRestore();
  });
});
