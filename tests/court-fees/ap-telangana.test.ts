import assert from 'node:assert/strict';
import test from 'node:test';
import { ANDHRA_PRADESH, TELANGANA } from '../../src/lib/court-fees/states';
import { computeFee, feeSummary, getFiling } from '../../src/lib/court-fees/engine';
import { paise, rupees } from './helpers';

for (const state of [ANDHRA_PRADESH, TELANGANA]) {
  test(`${state.name}: fee at the top of each band (derived from the Act, matches the research table)`, () => {
    const tops: [number, number][] = [
      [100, 12], [1000, 111], [10000, 786], [20000, 1386], [30000, 1786], [50000, 2386], [100000, 3426],
    ];
    for (const [value, fee] of tops) {
      assert.equal(paise(state, 'plaint', { value }), rupees(fee), `fee at ${value}`);
    }
  });

  test(`${state.name}: computed from the Act, not printed in an official source`, () => {
    assert.equal(paise(state, 'plaint', { value: 100000 }), rupees(3426));
    assert.equal(paise(state, 'plaint', { value: 500000 }), rupees(7426));
    assert.equal(paise(state, 'plaint', { value: 1000000 }), rupees(12426));
    assert.equal(paise(state, 'plaint', { value: 10000000 }), rupees(102426));
    // Part of a step counts as a full step.
    assert.equal(paise(state, 'plaint', { value: 100001 }), rupees(3526));
    // The smallest claim pays the minimum of 60 paise.
    assert.equal(paise(state, 'plaint', { value: 1 }), rupees(0.6));
    assert.equal(paise(state, 'plaint', { value: 6 }), rupees(1.2));
  });

  test(`${state.name}: valuation rules`, () => {
    // Possession: three fourths of market value. 20 lakh gives 15 lakh, fee 3426 + 140 steps x 100.
    assert.equal(paise(state, 'possession', { value: 2000000 }), rupees(17426));
    // Floor of Rs 300 applies on a tiny value: fee on 300 = 12 + 20 x 1.10... computed by the scale.
    assert.equal(paise(state, 'possession', { value: 10 }), paise(state, 'plaint', { value: 300 }));
    assert.equal(paise(state, 'possession-sra', { value: 10 }), paise(state, 'plaint', { value: 200 }));
    assert.equal(paise(state, 'injunction-title', { value: 100000 }), paise(state, 'plaint', { value: 50000 }));
    assert.equal(paise(state, 'declaration-injunction', { value: 100000 }), paise(state, 'plaint', { value: 50000 }));
    assert.equal(paise(state, 'partition-share', { value: 400000 }), paise(state, 'plaint', { value: 300000 }));
  });

  test(`${state.name}: fixed and banded fees (derived from the Act)`, () => {
    assert.equal(paise(state, 'partition-possession-munsif', {}), rupees(50));
    assert.equal(paise(state, 'partition-possession-district', { value: 9999 }), rupees(100));
    assert.equal(paise(state, 'partition-possession-district', { value: 9999.5 }), rupees(100));
    assert.equal(paise(state, 'partition-possession-district', { value: 10000 }), rupees(200));
    assert.equal(paise(state, 'not-otherwise-provided', { value: 2999 }), rupees(50));
    assert.equal(paise(state, 'not-otherwise-provided', { value: 2999.75 }), rupees(50));
    assert.equal(paise(state, 'not-otherwise-provided', { value: 3000 }), rupees(100));
    assert.equal(paise(state, 'not-otherwise-provided', { value: 5000 }), rupees(100));
    assert.equal(paise(state, 'not-otherwise-provided', { value: 10000 }), rupees(200));
    assert.equal(paise(state, 'not-otherwise-provided', { value: 10001 }), rupees(300));
    assert.match(feeSummary(state, getFiling(state, 'not-otherwise-provided')), /below Rs\. 3,000: Rs\. 50; Rs\. 3,000 to Rs\. 5,000: Rs\. 100; over Rs\. 5,000 up to Rs\. 10,000: Rs\. 200; over Rs\. 10,000: Rs\. 300/);
    assert.match(feeSummary(state, getFiling(state, 'arbitration-award')), /up to Rs\. 1,00,000: Rs\. 200; over Rs\. 1,00,000 up to Rs\. 5,00,000: Rs\. 500/);
    assert.equal(paise(state, 'writ', {}), rupees(100));
    assert.equal(paise(state, 'caveat', {}), rupees(10));
    assert.equal(paise(state, 'vakalatnama', { option: 'lower' }), rupees(2));
    assert.equal(paise(state, 'vakalatnama', { option: 'high-court' }), rupees(5));
    assert.equal(paise(state, 'matrimonial', { option: 'hma' }), rupees(10));
    assert.equal(paise(state, 'matrimonial', { option: 'sma' }), rupees(30));
    assert.equal(paise(state, 'arbitration-award', { value: 100000 }), rupees(200));
    assert.equal(paise(state, 'arbitration-award', { value: 100001 }), rupees(500));
    assert.equal(paise(state, 'arbitration-award', { value: 5_00_000 }), rupees(500));
    assert.equal(paise(state, 'arbitration-award', { value: 1_00_00_000 }), rupees(1000));
    assert.equal(paise(state, 'arbitration-award', { value: 1_00_00_001 }), rupees(2000));
    assert.equal(paise(state, 'arbitration-appeal', { value: 1_00_00_001 }), rupees(2500));
  });

  test(`${state.name}: probate is Nil up to Rs 1,000 and whole-rate above Rs 1,000`, () => {
    assert.equal(paise(state, 'probate', { value: 500 }), 0);
    assert.equal(paise(state, 'probate', { value: 1000 }), 0);
    assert.equal(paise(state, 'probate', { value: 1001 }), Math.round(1001 * 2)); // 2% above Rs 1,000
    assert.equal(paise(state, 'probate', { value: 5000 }), rupees(100)); // 2%
    assert.equal(paise(state, 'probate', { value: 50000 }), rupees(1500)); // 3%
    assert.equal(paise(state, 'probate', { value: 100000 }), rupees(4000)); // 4%
    assert.equal(paise(state, 'probate', { value: 200000 }), rupees(10000)); // 5%
    assert.equal(paise(state, 'succession-certificate', { value: 200000 }), rupees(12000)); // 6%
    assert.equal(paise(state, 'succession-certificate', { value: 25000 }), rupees(750)); // 3%
    assert.match(feeSummary(state, getFiling(state, 'probate')), /^up to Rs\. 1,000: Nil; over Rs\. 1,000 up to Rs\. 5,000: 2%/);
  });
}

test('Andhra Pradesh and Telangana share one fee table and charge the same on every value tested', () => {
  assert.equal(ANDHRA_PRADESH.scales.main, TELANGANA.scales.main);
  for (const value of [1, 99, 100, 101, 999, 1001, 25000, 49999, 50001, 99999, 100001, 654321, 98765432]) {
    assert.equal(paise(ANDHRA_PRADESH, 'plaint', { value }), paise(TELANGANA, 'plaint', { value }));
  }
});

test('Section 66-A: Telangana replaced it on 21 September 2020 and Andhra Pradesh still has the 2005 text', () => {
  const ap = ANDHRA_PRADESH.refunds.find((r) => r.id === 'section-89');
  const ts = TELANGANA.refunds.find((r) => r.id === 'section-66a');
  assert.ok(ap && ts);
  assert.match(ap.provenance.inForce, /16 August 2005 \(Act 22 of 2005\)/);
  for (const refund of [ap, ts]) assert.match(refund.event, /Court refers the parties/, 'the refund follows a referral, not any settlement');
  // Andhra Pradesh only published a proposal (High Court Notification 29/2023). It must not appear as law.
  assert.doesNotMatch(JSON.stringify(ANDHRA_PRADESH), /2024|74-A|electronic/);
  assert.match(ts.provenance.inForce, /21 September 2020/);
  assert.match(ts.text, /NEFT or RTGS/);
});
