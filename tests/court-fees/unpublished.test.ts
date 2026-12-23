import assert from 'node:assert/strict';
import test from 'node:test';
import { HARYANA, KERALA } from '../../src/lib/court-fees/states';
import { paise, rupees } from './helpers';

// Kerala and Haryana figures, from the official text.

test('Kerala: running totals at each slab start (derived from the Act)', () => {
  assert.equal(paise(KERALA, 'plaint', { value: 15000 }), rupees(600));
  assert.equal(paise(KERALA, 'plaint', { value: 50000 }), rupees(3400));
  assert.equal(paise(KERALA, 'plaint', { value: 1000000 }), rupees(98400));
  assert.equal(paise(KERALA, 'plaint', { value: 10000000 }), rupees(818400));
});

test('Kerala: worked examples (derived from the text, not printed in an official source)', () => {
  const rows: [number, number][] = [
    [100, 4], [1000, 40], [2500, 100], [5000, 200], [15000, 600], [20000, 1000], [50000, 3400],
    [100000, 8400], [100050, 8410], [500000, 48400], [1000000, 98400], [2500000, 218400],
    [5000000, 418400], [10000000, 818400], [20000000, 918400],
  ];
  for (const [value, fee] of rows) {
    assert.equal(paise(KERALA, 'plaint', { value }), rupees(fee), `fee at ${value}`);
  }
});

test('Kerala: the Advocate General cross-check (printed in the 2025 High Court judgment)', () => {
  // 4% of Rs 1,000 is Rs 40. After the floor it is 4% of Rs 5,000, which is Rs 200.
  assert.equal(paise(KERALA, 'plaint', { value: 1000 }), rupees(40));
  assert.equal(paise(KERALA, 'declaration-possession', { value: 1000 }), rupees(200));
});

test('Kerala: floors and fractions from the Finance Act 2025 (derived from the text)', () => {
  assert.equal(paise(KERALA, 'injunction-other', { value: 100 }), rupees(100)); // floor Rs 2,500
  assert.equal(paise(KERALA, 'possession', { value: 100 }), rupees(1000)); // floor Rs 20,000
  assert.equal(paise(KERALA, 'possession-sra', { value: 30000 }), rupees(400)); // one third = 10,000, the floor; fee on 10,000 is 400
  assert.equal(paise(KERALA, 'declaration-injunction', { value: 200000 }), rupees(8400)); // half = 1,00,000
  assert.equal(paise(KERALA, 'compensation', { value: 1000000 }), rupees(10000)); // 1%
  assert.equal(paise(KERALA, 'partition-possession', { option: 'munsiff' }), rupees(500));
  assert.equal(paise(KERALA, 'partition-possession', { option: 'sub-district' }), rupees(2000));
  assert.equal(paise(KERALA, 'revenue-register', {}), rupees(75));
});

test('Kerala: banded fixed fees (derived from the text)', () => {
  assert.equal(paise(KERALA, 'cheque-bounce', { value: 50000 }), rupees(250));
  assert.equal(paise(KERALA, 'cheque-bounce', { value: 50001 }), rupees(500));
  assert.equal(paise(KERALA, 'cheque-bounce', { value: 10_00_000 }), rupees(1000));
  assert.equal(paise(KERALA, 'cheque-bounce', { value: 50_00_001 }), rupees(10000));
  assert.equal(paise(KERALA, 'family-petition', { value: 5_00_000 }), rupees(200));
  assert.equal(paise(KERALA, 'family-petition', { value: 1_00_00_001 }), rupees(5000));
  assert.equal(paise(KERALA, 'family-appeal', { value: 1_00_00_001 }), rupees(2500));
  assert.equal(paise(KERALA, 'cheque-appeal', { value: 2_00_001 }), rupees(1000));
});

test('Kerala: probate is 1% up to Rs 1 crore (derived from the 2003 text)', () => {
  assert.equal(paise(KERALA, 'probate', { value: 5000000 }), rupees(50000));
});

test('Kerala: refund shares include Section 69A 100% ADR refund, plus KLBF 1% and Sec 4A/52 traps', () => {
  const shares = Object.fromEntries(KERALA.refunds.map((r) => [r.id, r.fraction]));
  assert.deepEqual(shares['section-69a'], [1, 1]);
  assert.deepEqual(shares['rejected-delay'], [1, 1]);
  assert.deepEqual(shares['time-barred'], [1, 2]);
  assert.deepEqual(shares['compromise'], [1, 2]);
  assert.ok(KERALA.traps.some((t) => /Section 76 allows up to 1%/.test(t.text)));
  assert.ok(KERALA.traps.some((t) => /4A/.test(t.text) && /52/.test(t.text)));
  assert.equal(KERALA.filings.find((f) => f.id === 'arbitration-award')?.label, 'Application to set aside an arbitral award');
  assert.equal(KERALA.filings.find((f) => f.id === 'arbitration-appeal')?.label, 'Arbitration appeal against a section 34 order');
  assert.ok(KERALA.traps.some((t) => /7 paise/.test(t.text)));
  assert.equal(KERALA.published, true);
});

test('Haryana: fee at each slab start (printed in the Act, read on India Code)', () => {
  const starts: [number, number][] = [
    [15000, 375], [27000, 795], [39000, 1335], [51000, 1995], [63000, 2775], [75000, 3675],
    [500000, 31300], [1000000, 58800], [2000000, 103800], [7500000, 206300],
  ];
  for (const [value, fee] of starts) {
    assert.equal(paise(HARYANA, 'plaint', { value }), rupees(fee), `fee at ${value}`);
  }
});

test('Haryana: values inside a slab and the band above Rs 75 lakh', () => {
  assert.equal(paise(HARYANA, 'plaint', { value: 10000 }), rupees(250));
  assert.equal(paise(HARYANA, 'plaint', { value: 20000 }), rupees(550)); // 375 + 3.5% of 5,000
  assert.equal(paise(HARYANA, 'plaint', { value: 200000 }), rupees(3675 + 8125)); // 6.5% of 1,25,000
  // The signed Act says Rs 25 per Rs 5,000. India Code prints Rs 500, and the page must say so.
  assert.equal(paise(HARYANA, 'plaint', { value: 7500001 }), rupees(206325));
  assert.equal(paise(HARYANA, 'plaint', { value: 7505000 }), rupees(206325));
  assert.equal(paise(HARYANA, 'plaint', { value: 7505001 }), rupees(206350));
  assert.equal(paise(HARYANA, 'plaint', { value: 10000000 }), rupees(218800));
  assert.ok(HARYANA.traps.some((t) => /India Code prints/.test(t.text) && /Rs\. 500\b/.test(t.text) && /Rs\. 5,000/.test(t.text)));
  assert.match(HARYANA.mainScaleProvenance.sourceUrl, /haryanaassembly\.gov\.in/);
  assert.equal(HARYANA.published, true);
});

test('Haryana: succession petition stamp qualification and Central Section 16 100% ADR refund', () => {
  const small = HARYANA.filings.find((f) => f.id === 'district-small');
  assert.ok(small && small.fee.kind === 'choice');
  const succ = small.fee.options.find((o) => o.id === 'succession');
  assert.match(succ?.label ?? '', /petition stamp/i);
  assert.match(succ?.label ?? '', /Article 12/i);
  const adr = HARYANA.refunds.find((r) => r.id === 'section-16-adr');
  assert.deepEqual(adr?.fraction, [1, 1]);
  assert.match(adr?.provenance.ref ?? '', /Section 16/);
});

test('Haryana: the printed oddity at Rs 30 lakh is kept as printed and documented', () => {
  // The row below ends at 1,38,800 but the next row starts at 1,38,000.
  assert.equal(paise(HARYANA, 'plaint', { value: 3000000 }), rupees(138800));
  assert.equal(paise(HARYANA, 'plaint', { value: 3000001 }), rupees(138000) + 3); // 2.5 paise rounds to 3
  assert.ok(HARYANA.traps.some((t) => /1,38,000/.test(t.text)));
});

test('Haryana: fixed fees from the official 2023 district chart and 1990 Act', () => {
  assert.equal(paise(HARYANA, 'la-appeal', {}), rupees(100));
  assert.equal(paise(HARYANA, 'district-rent', {}), rupees(15));
  assert.equal(paise(HARYANA, 'district-hma', {}), rupees(25));
  assert.equal(paise(HARYANA, 'district-arbitration', { option: 's34' }), rupees(300));
  assert.equal(paise(HARYANA, 'district-arbitration', { option: 's9' }), rupees(150));
  assert.equal(paise(HARYANA, 'hc-matrimonial-appeal', {}), rupees(24.5));
  assert.equal(paise(HARYANA, 'hc-rent-revision', {}), rupees(15));
});
