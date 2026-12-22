import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHANDIGARH, DELHI } from '../../src/lib/court-fees/states';
import { computeRefund, feeFor } from '../../src/lib/court-fees/engine';
import { paise, rupees, toPaise } from './helpers';

const chartRows: [number, string][] = JSON.parse(
  readFileSync(join(__dirname, 'fixtures', 'phhc-chart-2016-rows.json'), 'utf8'),
);

for (const state of [DELHI, CHANDIGARH]) {
  test(`${state.name}: every row of the official High Court chart (printed in an official source)`, () => {
    assert.equal(chartRows.length, 280);
    let checked = 0;
    for (const [value, fee] of chartRows) {
      // The 8,250 row prints 995.20 in the chart. The pattern and the Delhi chart give 955.20. It is a misprint.
      if (value === 8250) {
        assert.equal(paise(state, 'plaint', { value }), toPaise('955.20'), 'misprinted row uses the formula');
        continue;
      }
      assert.equal(paise(state, 'plaint', { value }), toPaise(fee), `fee at ${value}`);
      checked += 1;
    }
    assert.equal(checked, 279);
  });

  test(`${state.name}: rows named in the research (printed in an official source)`, () => {
    const printed: [number, string][] = [
      [100, '10.00'], [500, '50.00'], [510, '76.50'], [1000, '150.00'], [1100, '162.20'],
      [5000, '638.00'], [5250, '662.40'], [10000, '1126.00'], [10500, '1162.50'],
      [20000, '1856.00'], [21000, '1904.80'], [30000, '2344.00'], [32000, '2392.80'],
      [50000, '2832.00'], [55000, '2880.80'], [100000, '3320.00'], [200000, '4296.00'],
      [400000, '6248.00'],
    ];
    for (const [value, fee] of printed) {
      assert.equal(paise(state, 'plaint', { value }), toPaise(fee), `fee at ${value}`);
    }
  });

  test(`${state.name}: values worked out from the official rule (derived from the text)`, () => {
    const derived: [number, string][] = [
      [500000, '7224.00'], [1000000, '12104.00'], [2000000, '21864.00'],
      [10000000, '99944.00'], [20000000, '197544.00'],
      [400001, '6296.80'], // part of a Rs 5,000 step counts as a full step
    ];
    for (const [value, fee] of derived) {
      assert.equal(paise(state, 'plaint', { value }), toPaise(fee), `fee at ${value}`);
    }
  });

  test(`${state.name}: there is no maximum fee`, () => {
    assert.ok(paise(state, 'plaint', { value: 100_00_00_000 }) > paise(state, 'plaint', { value: 10_00_00_000 }));
  });
}

test('Delhi: possession under section 6 pays half the plaint fee (derived from the judgment)', () => {
  assert.equal(paise(DELHI, 'possession-sra6', { value: 1000000 }), toPaise('6052.00'));
  assert.equal(paise(DELHI, 'possession-sra6', { value: 100000 }), toPaise('1660.00'));
});

test('Delhi: fixed fees (printed in an official source)', () => {
  assert.equal(paise(DELHI, 'partition-possession', {}), rupees(19.5));
  assert.equal(DELHI.filings.some((f) => f.id === 'declaration-fixed'), false, 'no source confirms this fixed fee');
  assert.equal(paise(DELHI, 'matrimonial', {}), rupees(15));
  assert.equal(paise(DELHI, 'complaint', {}), rupees(1.25));
  assert.equal(paise(DELHI, 'application', { option: 'district' }), rupees(1.25));
  assert.equal(paise(DELHI, 'application', {}), rupees(1.25));
  assert.equal(paise(DELHI, 'bail', { option: 'sessions' }), rupees(1.5));
  assert.equal(paise(DELHI, 'vakalatnama', {}), rupees(1.25));
});

test('Delhi: an injunction suit never pays less than Rs 13 (printed in an official source)', () => {
  assert.equal(paise(DELHI, 'injunction', { value: 500 }), rupees(50)); // above the minimum
  assert.equal(paise(DELHI, 'injunction', { value: 10 }), rupees(13)); // chart fee 1.00 raised to 13
});

test('Delhi: succession certificate is 2.5% (printed in an official handbook of 2006)', () => {
  assert.equal(paise(DELHI, 'succession-certificate', { value: 100000 }), rupees(2500));
});

test('Delhi: full refund on settlement from 6 March 2026 (official text)', () => {
  const rule = DELHI.refunds.find((r) => r.id === 'settlement-2026');
  assert.ok(rule);
  assert.deepEqual(computeRefund(rule, 6248), { ok: true, refund: 6248 });
  assert.match(rule.provenance.inForce, /6 March 2026/);
  const old = DELHI.refunds.find((r) => r.id === 'settlement-old');
  assert.ok(old?.historical);
  assert.deepEqual(computeRefund(old, 6248), { ok: true, refund: 3124 });
});

test('Delhi and Chandigarh share one table and Delhi does not use the struck-down 2012 slabs', () => {
  assert.equal(DELHI.scales.main, CHANDIGARH.scales.main);
  // 2012 Act slabs would be 2% to 4% of the value. At Rs 10 lakh that would be at least Rs 20,000.
  assert.ok(feeFor(DELHI, 'plaint', { value: 1000000 }) < 13000);
});

test('Chandigarh: land acquisition appeal and High Court table (official text, dated 2016)', () => {
  assert.equal(paise(CHANDIGARH, 'la-appeal', {}), rupees(100));
  assert.equal(paise(CHANDIGARH, 'hc-civil-writ', {}), rupees(50));
  assert.equal(paise(CHANDIGARH, 'hc-appeal-fixed', { option: 'matrimonial' }), rupees(19.5));
  assert.equal(paise(CHANDIGARH, 'hc-appeal-fixed', { option: 'efa' }), rupees(25));
  assert.equal(paise(CHANDIGARH, 'hc-petition-fixed', { option: 'rent-revision' }), rupees(13));
  assert.equal(paise(CHANDIGARH, 'hc-petition-fixed', { option: 'caveat' }), rupees(6.5));
  assert.equal(paise(CHANDIGARH, 'hc-petition-fixed', { option: 'winding-up' }), rupees(260));
  const adr = CHANDIGARH.refunds.find((r) => r.id === 'section-16-adr');
  assert.ok(adr);
  assert.deepEqual(computeRefund(adr, 3320), { ok: true, refund: 3320 });
});
