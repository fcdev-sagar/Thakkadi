import assert from 'node:assert/strict';
import test from 'node:test';
import sitemap from '../../src/app/sitemap';
import { buildBreadcrumbSchema } from '../../src/lib/seo/json-ld';
import { VERIFICATION } from '../../src/data/verification';

test('breadcrumb data includes the current page as the last step, without a link', () => {
  const schema = buildBreadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: 'Court Fee Calculator' },
  ]);
  assert.equal(schema.itemListElement.length, 2);
  assert.equal(schema.itemListElement[0].item, 'https://thakkadi.in/');
  assert.equal(schema.itemListElement[1].name, 'Court Fee Calculator');
  assert.equal(schema.itemListElement[1].position, 2);
  assert.equal('item' in schema.itemListElement[1], false);
});

test('calculator pages carry the date their rules were last checked', () => {
  const entries = sitemap();
  for (const [tool, path] of [
    ['court-fee', '/court-fee-calculator'],
    ['limitation', '/limitation-calculator'],
    ['stamp-duty', '/stamp-duty-calculator'],
  ] as const) {
    const entry = entries.find((e) => e.url === `https://thakkadi.in${path}`);
    assert.equal(entry?.lastModified, VERIFICATION[tool].checkedOn, path);
  }
});
