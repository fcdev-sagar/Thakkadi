import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateStampDuty } from '../../src/lib/stamp-duty/engine/calculator';
import { getInstrumentById } from '../../src/lib/stamp-duty/constants/instruments';
import { getStampDutyAnswer } from '../../src/data/answers/stamp-duty-answers';
import { getStampAnswerModel } from '../../src/lib/answers/stamp-duty-model';
import { STAMP_DUTY_FAQS } from '../../src/data/faqs/stamp-duty-faqs';
import { CONSUMER_TIME_LIMITS } from '../../src/lib/consumer/consumer-fee';
import { FILINGS } from '../../src/lib/drt/drt-fee';
import { courtForValue } from '../../src/data/karnataka-courts';
import { buildOpenData } from '../../scripts/open-data/build';

// Sources read on 2026-12-25: public/laws/documents (Karnataka Stamp Act, Registration Act, Consumer
// Protection Act), the 2020 consumer procedure regulations, the SARFAESI Act and the DRT rules copy.
const L = 1_00_000;
const lease = (years: number) => calculateStampDuty({ instrumentId: 'lease_short_term', leaseTermYears: years, leaseUse: 'residential', annualRent: 2 * L });
const noteText = (notes: readonly string[]) => notes.join(' ');
const desc = (id: string) => getInstrumentById(id)!.description;

test('SD-1: the open data does not say the sale value is rounded up to Rs 100', () => {
  const rates = JSON.parse(buildOpenData()['stamp-duty-rates.json']);
  const sale = rates.rows.find((r: { item: string }) => r.item === 'conveyance_rate');
  assert.match(sale.note, /not rounded to Rs 100/);
});

test('SD-2: a first-sale flat at the lower rate cites Art. 20(2A), above Rs 45 lakh Art. 20(1)', () => {
  const flat = (v: number) => calculateStampDuty({ instrumentId: 'sale_deed', propertyValue: v, place: 'city', isFirstSaleFlat: true }).section;
  assert.equal(flat(20 * L), 'Art. 20(2A)');
  assert.equal(flat(45 * L), 'Art. 20(2A)');
  assert.equal(flat(45 * L + 1), 'Art. 20(1)');
});

test('SD-3: the family lease note gives the fixed amounts and says they can be higher', () => {
  const text = noteText(lease(1).notes);
  assert.match(text, /5,000.*3,000.*1,000/);
  assert.match(text, /more than the ordinary duty on a short home lease/);
  assert.doesNotMatch(text, /may pay a lower fixed duty/);
  assert.equal(lease(1).stampDuty, 500);
});

test('SD-4: a lease result says when registration is compulsory and when optional', () => {
  const text = noteText(lease(0.92).notes);
  assert.match(text, /17\(1\)\(d\)/);
  assert.match(text, /18\(c\)/);
});

test('SD-5: the power to sell choice warns that a joint development power is different', () => {
  assert.match(desc('poa_property_sale'), /joint development.*41\(ea\).*Rs 200/);
});

test('SD-6: the family sale power row gives the attorney count and does not cite Art. 41(eb) for the fixed duty', () => {
  const row = getStampAnswerModel('power-of-attorney')!.rows[2];
  assert.deepEqual(row.valueLines, ['Up to 5 attorneys']);
  assert.equal(row.section, 'Art. 41(a)-(d), (h)');
  const rule = noteText(getStampDutyAnswer('power-of-attorney')!.rule);
  assert.doesNotMatch(rule, /Under Article 41\(eb\), a family power/);
  assert.match(rule, /41\(ea\)/);
  assert.match(rule, /17\(1\)\(f\)/);
});

test('SD-7: agreement set-off needs the same parties, and a separate power counts as possession', () => {
  const spec = getStampDutyAnswer('sale-agreement')!;
  assert.match(noteText(spec.rule), /between the same parties/);
  assert.match(spec.trap!.text, /Explanation I\b/);
  assert.match(desc('agreement_to_sell_with_possession'), /same parties/);
  assert.match(desc('agreement_to_sell_without_possession'), /power of attorney/);
});

test('SD-7: release value, public charitable trust and rounding wording', () => {
  assert.match(getInstrumentById('release_deed')!.valueLabel!, /share/);
  assert.match(desc('trust_no_property'), /public religious and charitable/);
  assert.match(desc('trust_with_property'), /54\(i\)/);
  assert.doesNotMatch(STAMP_DUTY_FAQS[0].answer, /Act, 1957\), rounded up/);
});

test('CF-1: only the National Commission can set aside an ex parte order', () => {
  const row = CONSUMER_TIME_LIMITS.find((t) => t.source.includes('14(1)(ii)'))!;
  assert.match(row.step, /ex parte order \(National Commission only\)/);
  assert.match(row.source, /Section 61/);
  assert.match(row.period, /^30 days/);
});

test('CF-2: appeal rows carry their conditions', () => {
  const by = (s: string) => CONSUMER_TIME_LIMITS.find((t) => t.source.startsWith(s))!;
  for (const source of ['Section 41', 'Section 51', 'Section 67']) assert.match(by(source).period, /ordered to pay/);
  assert.match(by('Section 51').period, /substantial question of law/);
  assert.match(by('Section 67').step, /original jurisdiction/);
  assert.match(by('Section 38').period, /from receiving the complaint/);
});

test('DRT-1: every SARFAESI choice says a guarantor or mortgagor is a borrower', () => {
  for (const f of FILINGS.filter((x) => /^sarfaesi-1[78]/.test(x.id))) assert.match(f.label, /guarantor or mortgagor/, f.id);
});

test('DRT-2: clerical review is excluded, and row 5 is on the amount appealed against', () => {
  assert.match(FILINGS.find((f) => f.id === 'review-final')!.label, /not a clerical/);
  assert.match(FILINGS.find((f) => f.id === 'recovery-officer-appeal')!.debtHelp!, /amount appealed against/);
});

test('the money recovery court reason names the Civil Judge once', () => {
  const { reason } = courtForValue(1_24_000, 'elsewhere', { commercial: false, smallCausesApplies: false });
  assert.equal(reason, 'This court hears suits up to Rs 15,00,000, since 19 June 2024.');
});
