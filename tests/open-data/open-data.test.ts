import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildOpenData, csvCell, toCsv } from '../../scripts/open-data/build';
import { AD_VALOREM_SLABS } from '../../src/lib/court-fee/constants/slabs';
import { LIMITATION_RULES } from '../../src/data/limitation-rules';
import { INSTRUMENTS } from '../../src/lib/stamp-duty/constants/instruments';
import { SUIT_TYPES } from '../../src/lib/court-fee/constants/suit-categories';

const dir = fileURLToPath(new URL('../../public/data/', import.meta.url));

test('committed open data files match the export script (run npm run export-open-data)', () => {
  const built = buildOpenData();
  assert.deepEqual(readdirSync(dir).sort(), Object.keys(built).sort());
  for (const [name, text] of Object.entries(built)) {
    assert.equal(readFileSync(`${dir}${name}`, 'utf8'), text, name);
  }
});

test('every table has the same rows in JSON and CSV, and one row per engine entry', () => {
  const counts: Record<string, number> = {
    'court-fee-slabs': AD_VALOREM_SLABS.length,
    'court-fee-suit-types': SUIT_TYPES.length,
    'stamp-duty-instruments': INSTRUMENTS.length,
    'limitation-rules': LIMITATION_RULES.length,
  };
  for (const [name, count] of Object.entries(counts)) {
    const json = JSON.parse(readFileSync(`${dir}${name}.json`, 'utf8')) as { rows: unknown[]; checkedOn: string; officialSources: { url: string }[] };
    assert.equal(json.rows.length, count, name);
    assert.match(json.checkedOn, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(json.officialSources.length > 0);
    const csvLines = readFileSync(`${dir}${name}.csv`, 'utf8').trimEnd().split('\n');
    assert.ok(csvLines.length >= count + 1, `${name} csv has a header and a line per row`);
  }
});

test('the slab file carries the engine numbers', () => {
  const json = JSON.parse(readFileSync(`${dir}court-fee-slabs.json`, 'utf8')) as { rows: { slab: number; base_fee_rupees: number; rate: number }[] };
  for (const slab of AD_VALOREM_SLABS) {
    const row = json.rows.find((r) => r.slab === slab.number);
    assert.equal(row?.base_fee_rupees, slab.baseFee);
    assert.equal(row?.rate, slab.rate);
  }
});

test('csv cells are quoted when they hold commas, quotes or line breaks', () => {
  assert.equal(csvCell('plain'), 'plain');
  assert.equal(csvCell('a, b'), '"a, b"');
  assert.equal(csvCell('say "hi"'), '"say ""hi"""');
  assert.equal(csvCell('two\nlines'), '"two\nlines"');
  assert.equal(csvCell(null), '');
  assert.equal(toCsv([{ a: 1, b: null }]), 'a,b\n1,\n');
});

test('the README names the checked date and the official source, and adds no licence', () => {
  const readme = readFileSync(`${dir}README.md`, 'utf8');
  assert.match(readme, /Checked against the official text on 2026-12-10/);
  assert.match(readme, /dpal\.karnataka\.gov\.in/);
  assert.doesNotMatch(readme, /licen[cs]e/i);
});
