import { existsSync, readdirSync, readFileSync } from 'node:fs';

import { describe, expect, test } from 'vitest';

import { installedPackages, licenceProblem, problems } from '../../scripts/licences.ts';

describe('licences of the packages', () => {
  test.each([
    'MIT',
    'ISC',
    'Apache-2.0',
    'BSD-3-Clause',
    'MPL-2.0',
    'LGPL-3.0-or-later',
    'Apache-2.0 AND LGPL-3.0-or-later',
    'OFL-1.1',
    'EUPL-1.2',
  ])('%s is accepted', (licence) => {
    expect(licenceProblem(licence)).toBeUndefined();
  });

  test.each([
    ['AGPL-3.0-only', 'through a network'],
    ['GPL-3.0-or-later', 'the full program'],
    ['GPL-2.0', 'the full program'],
    ['MIT AND GPL-3.0-only', 'the full program'],
    ['SSPL-1.0', 'not an open-source licence'],
    ['BUSL-1.1', 'not an open-source licence'],
    ['FSL-1.1-Apache-2.0', 'not an open-source licence'],
    ['FSL-1.1-MIT', 'not an open-source licence'],
    ['CC-BY-NC-4.0', 'commercial use'],
    ['MIT AND Commons-Clause', 'commercial use'],
    ['UNLICENSED', 'no permission'],
    ['SEE LICENSE IN LICENSE.txt', 'a person must read it'],
  ])('%s is not accepted', (licence, reason) => {
    expect(licenceProblem(licence)).toContain(reason);
  });

  test('a package without a licence is not accepted', () => {
    expect(licenceProblem(undefined)).toBe('the package names no licence');
    expect(licenceProblem(' ')).toBe('the package names no licence');
  });

  test('a choice of licences is accepted if one of them is', () => {
    expect(licenceProblem('(MIT OR GPL-3.0-only)')).toBeUndefined();
    expect(licenceProblem('GPL-2.0 OR AGPL-3.0')).toContain('the full program');
  });

  test('the report names the package, its versions, its licence and the reason', () => {
    const listing = {
      MIT: [{ name: 'good', versions: ['1.0.0'], license: 'MIT' }],
      'AGPL-3.0': [{ name: '@scope/bad', versions: ['2.0.0', '2.1.0'], license: 'AGPL-3.0' }],
      Unknown: [{ name: 'none', versions: ['0.1.0'], license: 'Unknown' }],
    };
    expect(problems(listing)).toEqual([
      '@scope/bad@2.0.0, 2.1.0 (AGPL-3.0): it puts its conditions on a site that people use through a network',
      'none@0.1.0 (Unknown): the package names no licence',
    ]);
  });

  test('each installed package of this project has an accepted licence', { timeout: 30_000 }, () => {
    const listing = installedPackages();
    expect(Object.values(listing).flat().length).toBeGreaterThan(100);
    expect(problems(listing)).toEqual([]);
  });
});

describe('licence of the project', () => {
  // The form of the OpenSSF badge looks for a licence only in a top-level file with the name LICENSE or COPYING.
  // It found no licence in LICENCE.md, and an answer of a person cannot change its result.
  test('the licence of the code is in the file that programs look for', () => {
    expect(readdirSync('.').filter((name) => /^(license|copying)(\.md|\.txt)?$/i.test(name))).toEqual(['LICENSE.md']);
    expect(readFileSync('LICENSE.md', 'utf8')).toContain('EUROPEAN UNION PUBLIC LICENCE v. 1.2');
  });

  test.each(['README.md', 'CONTRIBUTING.md', 'LICENSE-CONTENT.md'])(
    '%s links to licence files that exist',
    (document) => {
      const files = [...readFileSync(document, 'utf8').matchAll(/\]\((LICEN[CS]E[^)]*)\)/g)].map(
        ([, file]) => file ?? '',
      );
      expect(files.length).toBeGreaterThan(0);
      expect(files.filter((file) => !existsSync(file))).toEqual([]);
    },
  );
});
