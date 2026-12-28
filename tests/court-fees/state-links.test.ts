import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getCourtFeeStateLinks } from '../../src/lib/court-fees/state-links';
import { getPublishedStates } from '../../src/lib/court-fees/states';

test('the state links start with Karnataka and cover every published state once', () => {
  const links = getCourtFeeStateLinks();
  assert.deepEqual(links[0], { name: 'Karnataka', href: '/court-fee-calculator' });

  const others = links.slice(1);
  assert.deepEqual(
    others.map((link) => link.href).sort(),
    getPublishedStates().map((state) => `/court-fees/${state.slug}`).sort(),
  );
  const names = others.map((link) => link.name);
  assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b)));
});
