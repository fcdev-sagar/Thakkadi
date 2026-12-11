import assert from 'node:assert/strict';
import test from 'node:test';
import { courtFeeExamples, limitationExamples, stampDutyExamples } from '../../src/lib/seo/examples';
import { calculateCourtFee } from '../../src/lib/court-fee/fee-engine/calculator';
import { AD_VALOREM_SLABS } from '../../src/lib/court-fee/constants/slabs';
import { calculateStampDuty } from '../../src/lib/stamp-duty/engine/calculator';
import { calculateLimitation } from '../../src/lib/limitation/limitation-engine';

const rs = (n: number) => `Rs ${n.toLocaleString('en-IN')}`;
const plain = (text: string) => text.replace(/\u00a0/g, ' ');

test('court fee examples carry the fee and section the engine returns', () => {
  const items = courtFeeExamples().items.map(plain);
  assert.equal(items.length, 3);
  const cases: [string, Record<string, number>][] = [
    ['money_suit', { amount: 5_00_000 }],
    ['specific_perf_sale', { amount: 20_00_000 }],
    ['partition_joint_possession', { shareValue: 10_00_000 }],
  ];
  cases.forEach(([id, values], i) => {
    const result = calculateCourtFee({ suitTypeId: id, values });
    assert.ok(result.fee > 0);
    assert.ok(items[i].includes(`court fee of ${rs(result.fee)} (${result.section})`), items[i]);
  });
});

test('the money suit example matches the Schedule I slab formula worked by hand', () => {
  const slab = AD_VALOREM_SLABS.find((s) => s.number === 4);
  assert.ok(slab);
  const byFormula = slab.baseFee + slab.rate * (5_00_000 - slab.threshold);
  assert.equal(byFormula, 33_375);
  assert.ok(plain(courtFeeExamples().items[0]).includes(rs(byFormula)));
});

test('limitation examples carry the last day and period the engine returns', () => {
  const items = limitationExamples().items.map(plain);
  assert.equal(items.length, 3);
  const cases = [
    { caseType: 'civil', courtLevel: 'district_court', judgmentDate: '2025-03-04', action: 'appeal' },
    { caseType: 'criminal', courtLevel: 'sessions_court', judgmentDate: '2025-03-10', action: 'appeal' },
    { caseType: 'civil', courtLevel: 'high_court', judgmentDate: '2025-02-14', action: 'slp' },
  ] as const;
  cases.forEach((c, i) => {
    const option = calculateLimitation({ ...c, judgmentType: 'final' }).options.find((o) => o.action === c.action);
    assert.ok(option?.lastDate);
    const [year, month, day] = option.lastDate.split('-').map(Number);
    const month_name = new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-IN', { month: 'long', timeZone: 'UTC' });
    assert.ok(items[i].includes(`until ${day} ${month_name} ${year}.`), items[i]);
    assert.ok(items[i].includes(`The limit is ${option.limitationPeriod} under ${option.lawReference}.`), items[i]);
  });
});

test('stamp duty examples carry the duty, article and total the engine returns', () => {
  const items = stampDutyExamples().items.map(plain);
  assert.equal(items.length, 3);
  const sale = calculateStampDuty({ instrumentId: 'sale_deed', propertyValue: 50_00_000, place: 'city' });
  assert.ok(items[0].includes(`stamp duty of ${rs(sale.stampDuty)} (${sale.section})`));
  assert.ok(items[0].includes(`total is ${rs(sale.totalPayable)}`));
  assert.equal(sale.stampDuty, 50_00_000 * 0.05);
  const gift = calculateStampDuty({ instrumentId: 'gift_deed', propertyValue: 50_00_000, place: 'city', isFamilyRelation: true });
  assert.ok(items[1].includes(`stamp duty of ${rs(gift.stampDuty)} (${gift.section})`));
  assert.ok(items[1].includes(`total is ${rs(gift.totalPayable)}`));
  assert.ok(items[1].includes('registration fee is not included'));
  const lease = calculateStampDuty({
    instrumentId: 'lease_short_term', place: 'city', leaseTermYears: 1, leaseUse: 'residential', annualRent: 2_40_000, premium: 0,
  });
  assert.ok(items[2].includes(`stamp duty of ${rs(lease.stampDuty)} (${lease.section})`));
});

test('examples contain no dashes other than the plain hyphen', () => {
  for (const { lead, items } of [courtFeeExamples(), limitationExamples(), stampDutyExamples()]) {
    for (const text of [lead, ...items]) assert.doesNotMatch(text, /[–—]/);
  }
});
