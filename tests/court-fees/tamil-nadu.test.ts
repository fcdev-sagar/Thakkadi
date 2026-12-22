import assert from 'node:assert/strict';
import test from 'node:test';
import { TAMIL_NADU } from '../../src/lib/court-fees/states';
import { computeRefund } from '../../src/lib/court-fees/engine';
import { paise, rupees } from './helpers';

const fee = (filingId: string, value?: number, option?: string) => paise(TAMIL_NADU, filingId, { value, option });

test('Tamil Nadu: a flat 3%, no slabs, no minimum, no maximum (derived from Act 6 of 2017)', () => {
  assert.equal(fee('plaint', 100000), rupees(3000));
  assert.equal(fee('plaint', 1000), rupees(30));
  assert.equal(fee('plaint', 10000000), rupees(300000));
  assert.equal(fee('plaint', 100_00_00_000), rupees(3_00_00_000));
});

test('Tamil Nadu: any fraction of a rupee rounds up to the next rupee (derived from section 21-A)', () => {
  assert.equal(fee('plaint', 33333), rupees(1000)); // 999.99 -> 1000
  assert.equal(fee('plaint', 33334), rupees(1001)); // 1000.02 -> 1001
  assert.equal(fee('plaint', 1), rupees(1)); // 0.03 -> 1
  assert.equal(fee('plaint', 50), rupees(2)); // 1.50 -> 2
  assert.equal(fee('plaint', 100), rupees(3)); // exact, no rounding
  assert.equal(fee('plaint', 33.34), rupees(2)); // 3% of 33.34 = Rs 1.0002 -> rounds up to Rs 2 (no premature Math.round!)
  assert.equal(fee('cheque-bounce', 200.05), rupees(2)); // 0.5% of 200.05 = Rs 1.00025 -> rounds up to Rs 2
});

test('Tamil Nadu: value floors (derived from the Act)', () => {
  assert.equal(fee('declaration-possession', 1000), rupees(150)); // floor Rs 5,000 -> 150
  assert.equal(fee('declaration-possession', 5000), rupees(150));
  assert.equal(fee('declaration-possession', 100000), rupees(3000));
  assert.equal(fee('declaration-injunction', 100000), rupees(1500)); // half of market value
  assert.equal(fee('declaration-injunction', 1000), rupees(150)); // floor
  assert.equal(fee('declaration-other', 1000), rupees(150));
  assert.equal(fee('possession', 1000), rupees(150));
});

test('Tamil Nadu: fixed fees (derived from the Gazette text)', () => {
  assert.equal(fee('partition-possession', undefined, 'other'), rupees(5000));
  assert.equal(fee('partition-possession', undefined, 'high-court'), rupees(10000));
  assert.equal(fee('writ'), rupees(750));
  assert.equal(fee('article-227'), rupees(500));
  assert.equal(fee('original-petition-hc'), rupees(50));
  assert.equal(fee('vakalath'), rupees(10));
  assert.equal(fee('caveat'), rupees(20));
  assert.equal(fee('memo-appearance'), rupees(10));
  assert.equal(fee('appeal-order', undefined, 'lower'), rupees(100));
  assert.equal(fee('appeal-order', undefined, 'high-court'), rupees(1500));
  assert.equal(fee('appeal-order', undefined, 'commercial'), rupees(2000));
  assert.equal(fee('ip-appeal', undefined, 'tm-patent'), rupees(10000));
  assert.equal(fee('ip-appeal', undefined, 'other-ip'), rupees(5000));
  assert.equal(fee('revision', undefined, 'high-court'), rupees(200));
  assert.equal(fee('application', undefined, 'general'), rupees(20));
});

test('Tamil Nadu: percentages with a maximum (derived from the Gazette text)', () => {
  assert.equal(fee('cheque-bounce', 500000), rupees(2500));
  assert.equal(fee('cheque-bounce', 2500000), rupees(10000)); // 12,500 capped
  assert.equal(fee('probate', 1000000), rupees(25000)); // 30,000 capped
  assert.equal(fee('probate', 500000), rupees(15000));
  assert.equal(fee('succession-certificate', 1000000), rupees(25000));
  assert.equal(fee('arbitration-award', 1000000), rupees(30000));
  assert.equal(fee('arbitration-award', 10000000), rupees(100000)); // capped
  assert.equal(fee('arbitration-application', 10000000), rupees(100000));
  // Cheque fee is rounded up too: 0.5% of 12,345 is 61.725.
  assert.equal(fee('cheque-bounce', 12345), rupees(62));
});

test('Tamil Nadu: refunds (official text for sections 69 and 69-A)', () => {
  const settled = TAMIL_NADU.refunds.find((r) => r.id === 'settled-before-evidence');
  assert.ok(settled);
  assert.deepEqual(computeRefund(settled, 3000), { ok: true, refund: 3000 });
  assert.equal(settled.provenance.confidence, 'official');
  const ref89 = TAMIL_NADU.refunds.find((r) => r.id === 'section-89');
  assert.equal(ref89?.provenance.confidence, 'official');
});

test('Tamil Nadu: items read only from the compiled copy are labelled as not confirmed', () => {
  const secondary = TAMIL_NADU.filings.filter((f) => f.provenance.confidence === 'secondary');
  assert.ok(secondary.length > 0);
  for (const filing of secondary) {
    assert.match(filing.provenance.note ?? '', /Not yet confirmed from official text/);
  }
  for (const rule of TAMIL_NADU.refunds.filter((r) => r.provenance.confidence === 'secondary')) {
    assert.match(rule.provenance.note ?? '', /Not yet confirmed from official text/);
  }
});
