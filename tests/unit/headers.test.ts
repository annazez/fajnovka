import { readFileSync } from 'node:fs';

import { afterEach, describe, expect, test, vi } from 'vitest';

import occupancy from '../../api/occupancy.ts';
import { SITE } from '../../src/data/site.ts';
import config from '../../wrangler.json' with { type: 'json' };

/** The rules of public/_headers: a path on its own line, then indented `Name: value` lines. */
function rulesOf(text: string): Map<string, Map<string, string>> {
  const rules = new Map<string, Map<string, string>>();
  let current = new Map<string, string>();
  for (const line of text.split('\n')) {
    if (line.trim() === '' || line.trimStart().startsWith('#')) continue;
    if (!line.startsWith(' ')) {
      current = new Map();
      rules.set(line.trim(), current);
      continue;
    }
    const [name = '', ...value] = line.trim().split(':');
    current.set(name.toLowerCase(), value.join(':').trim());
  }
  return rules;
}

const rules = rulesOf(readFileSync('public/_headers', 'utf8'));
/** The headers that Cloudflare sends with each static file. */
const sent = rules.get('/*') ?? new Map<string, string>();
const directives = (value = ''): string[] => value.split(';').map((directive) => directive.trim());

/**
 * What Google wrote into the token of an origin trial. The token is Base64 of: one byte for the version,
 * a signature of 64 bytes, the length of the text in 4 bytes, and then the text as JSON.
 */
function claimsOf(token = ''): { origin: string; feature: string; expiry: number; isThirdParty?: boolean } {
  const text = Buffer.from(token, 'base64')
    .subarray(1 + 64 + 4)
    .toString('utf8');
  return JSON.parse(text) as { origin: string; feature: string; expiry: number; isThirdParty?: boolean };
}

describe('the headers of the site (public/_headers)', () => {
  test('search engines can list the site', () => {
    expect(sent.has('x-robots-tag')).toBe(false);
  });

  test('no other site can show a page in a frame, change its base address or receive a form', () => {
    expect(directives(sent.get('content-security-policy')).toSorted()).toEqual([
      "base-uri 'none'",
      "form-action 'none'",
      "frame-ancestors 'none'",
    ]);
    expect(sent.get('x-frame-options')).toBe('DENY');
  });

  test('the policy in the header does not limit scripts and styles: each page does that with hashes', () => {
    expect(sent.get('content-security-policy')).not.toMatch(/default-src|script-src|style-src/);
  });

  test('the browser uses HTTPS for two years', () => {
    const [age, ...rest] = directives(sent.get('strict-transport-security'));
    expect(Number(age?.replace('max-age=', ''))).toBeGreaterThanOrEqual(2 * 365 * 24 * 60 * 60);
    expect(rest).toContain('includeSubDomains');
  });

  test('the browser does not guess a content type and sends no referrer', () => {
    expect(sent.get('x-content-type-options')).toBe('nosniff');
    expect(sent.get('referrer-policy')).toBe('no-referrer');
  });

  test('a page shares its process and its files with no other site', () => {
    expect(sent.get('cross-origin-opener-policy')).toBe('same-origin');
    expect(sent.get('cross-origin-resource-policy')).toBe('same-origin');
  });

  test('a page gets no sensor, camera, microphone, position, payment or USB device', () => {
    const features = (sent.get('permissions-policy') ?? '').split(',').map((feature) => feature.trim());
    expect(features.length).toBeGreaterThanOrEqual(8);
    for (const feature of features) expect(feature).toMatch(/^[a-z-]+=\(\)$/);
    // The deck needs the full screen and the wake lock. Tools for AI agents must stay possible.
    expect(sent.get('permissions-policy')).not.toMatch(/fullscreen|screen-wake-lock|tools/);
  });

  test('Chrome gets the token of the WebMCP origin trial, and the token is for the address of the site', () => {
    const claims = claimsOf(sent.get('origin-trial'));
    expect(claims.feature).toBe('WebMCP');
    expect(claims.origin).toBe(`${new URL(SITE).origin}:443`);
  });

  test('the token is for the site itself: Chrome refuses a token for third-party matching in a header', () => {
    // Such a token works only in a script that the token origin gives to a page of another site.
    expect(claimsOf(sent.get('origin-trial')).isThirdParty).not.toBe(true);
  });

  test('the token has not ended: after its last day, get a new token or remove the header', () => {
    expect(claimsOf(sent.get('origin-trial')).expiry * 1000).toBeGreaterThan(Date.now());
  });

  test('the README names the day on which the token ends', () => {
    const end = new Date(claimsOf(sent.get('origin-trial')).expiry * 1000);
    const day = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(end);
    expect(readFileSync('README.md', 'utf8')).toContain(`The token ends on ${day}`);
  });

  test('a browser keeps a file of the build for one year, because its name changes with its content', () => {
    expect([...rules.keys()]).toEqual(['/*', '/_astro/*']);
    expect(rules.get('/_astro/*')).toEqual(new Map([['cache-control', 'public, max-age=31536000, immutable']]));
  });
});

describe('the Worker of Cloudflare (wrangler.json)', () => {
  test('it serves the site at the address of the site, and at no other address', () => {
    expect(config.routes).toEqual([{ pattern: new URL(SITE).host, custom_domain: true }]);
    expect(config.workers_dev).toBe(false);
    expect(config.preview_urls).toBe(false);
  });

  test('the code runs only for the server function, and the build is the static site', () => {
    expect(config.main).toBe('api/occupancy.ts');
    expect(config.assets).toEqual({ directory: './dist', run_worker_first: ['/api/occupancy'] });
  });

  test('the server function runs in the European Union, near Frankfurt', () => {
    expect(config.placement).toEqual({ region: 'aws:eu-central-1' });
  });

  test('Cloudflare keeps a log of each request to the Worker, without traces, and the deploy tool sends no usage data', () => {
    expect(config.observability).toEqual({
      logs: { enabled: true, head_sampling_rate: 1, invocation_logs: true, persist: true },
      traces: { enabled: false, head_sampling_rate: 1, persist: true },
    });
    expect(config.send_metrics).toBe(false);
  });
});

describe('an answer of the Worker (api/occupancy.ts)', () => {
  afterEach(() => vi.unstubAllGlobals());

  // Cloudflare adds the headers of public/_headers to a file only. The reading and the 404 come from the Worker.
  test.each(['/api/occupancy', '/no-page/'])('%s has the transport rule and the type rule of a file', async (path) => {
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json({ data: [] })));
    vi.stubGlobal('caches', {
      open: () => Promise.resolve({ match: () => Promise.resolve(undefined), put: () => Promise.resolve() }),
    });
    const response = await occupancy.fetch(new Request(new URL(path, SITE)));
    expect(response.headers.get('strict-transport-security')).toBe(sent.get('strict-transport-security'));
    expect(response.headers.get('x-content-type-options')).toBe(sent.get('x-content-type-options'));
    expect(sent.get('strict-transport-security')).toMatch(/^max-age=\d{8}/);
  });
});
