import { describe, expect, test } from 'vitest';

import { addressOf, differences } from '../../scripts/live-site.ts';

const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);

describe('the live site and the build (scripts/live-site.ts)', () => {
  test.each([
    ['index.html', '/'],
    ['cs/index.html', '/cs/'],
    ['cs/manual/index.html', '/cs/manual/'],
    ['llms.txt', '/llms.txt'],
    ['_astro/scene.js', '/_astro/scene.js'],
    ['.well-known/ard.json', '/.well-known/ard.json'],
  ])('the built file %s has the address %s', (file, address) => {
    expect(addressOf(file)).toBe(address);
  });

  const page = '<html><head><title>Fajnovka</title></head><body></body></html>';
  const build = new Map([
    ['index.html', bytes(page)],
    ['llms.txt', bytes('# Fajnovka\n')],
  ]);

  test('a site that gives the bytes of the build has no difference', async () => {
    const asked: string[] = [];
    const found = await differences(build, (address) => {
      asked.push(address);
      return Promise.resolve(bytes(address === '/' ? page : '# Fajnovka\n'));
    });
    expect(found).toEqual([]);
    expect(asked).toEqual(['/', '/llms.txt']);
  });

  test('an element that the host adds to a page is a difference, and the line shows it', async () => {
    // Cloudflare added such elements to each page one time: a script of Web Analytics and meta elements for agents.
    const added = page.replace('</title>', '</title><meta name="agent:endpoint" content="/.well-known/search">');
    const found = await differences(build, (address) =>
      Promise.resolve(bytes(address === '/' ? added : '# Fajnovka\n')),
    );
    // The build and the site share the first sign of the next element, so the difference starts one byte later.
    const first = page.indexOf('</head>') + 1;
    expect(found).toEqual([
      `/: the build has ${page.length} bytes and the site gives ${added.length}. The first difference is at byte ${first}: ${added.slice(first, first + 120)}`,
    ]);
    expect(found[0]).toContain('meta name="agent:endpoint"');
  });

  test('a file that the site cuts short is a difference', async () => {
    const found = await differences(build, (address) => Promise.resolve(bytes(address === '/' ? page : '# Fajn')));
    expect(found).toEqual([
      '/llms.txt: the build has 11 bytes and the site gives 6. The first difference is at byte 6: ',
    ]);
  });

  test('a file that the site does not give is a difference', async () => {
    const found = await differences(build, (address) => Promise.resolve(address === '/' ? bytes(page) : 404));
    expect(found).toEqual(['/llms.txt: the site answers 404']);
  });
});
