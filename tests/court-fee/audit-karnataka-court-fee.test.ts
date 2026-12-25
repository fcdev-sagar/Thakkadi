import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateCourtFee } from '../../src/lib/court-fee/fee-engine/calculator';
import { COURT_FEE_ANSWERS, getCourtFeeAnswer } from '../../src/data/answers/court-fee-answers';
import { SUIT_COURT_BY_VALUE } from '../../src/data/answers/court-by-value';
import { courtForValue } from '../../src/data/karnataka-courts';
import { sectionWords } from '../../src/lib/answers/format';
import { getCourtFeeAnswerModel } from '../../src/lib/answers/court-fee-model';
import { getSectionById } from '../../src/data/laws';
import { parseLawReference } from '../../src/lib/legal-reference/parser';
import { MONEY_TIME_LIMITS } from '../../src/lib/money-recovery/money-recovery';
import { amountBoxText } from '../../src/components/ui/CurrencyInput';

const calc = (suitTypeId: string, values: Record<string, number>) => calculateCourtFee({ suitTypeId, values });
const plain = (text: string | undefined) => (text ?? '').replace(/\u00a0/g, ' ');

test('succession certificate working adds up to the total shown, with and without a certificate amount', () => {
  const both = calc('probate_extended_cert', { debtsInCertificate: 5_00_000, debtsAddedByExtension: 2_00_000 });
  assert.equal(both.fee, 27_925);
  assert.match(plain(both.computation), /One and a half times Rs\. 5,970 = Rs\. 8,955\./);
  assert.match(plain(both.computation), /Rs\. 18,970 \+ Rs\. 8,955 = Rs\. 27,925\.$/);
  const only = calc('probate_extended_cert', { debtsInCertificate: 0, debtsAddedByExtension: 2_00_000 });
  assert.match(plain(only.computation), /One and a half times Rs\. 5,970 = Rs\. 8,955\./);
});

test('a working with a rounded figure says it was rounded', () => {
  assert.match(plain(calc('review_within_90d', { amount: 1_00_000 }).computation), /= Rs\. 3,313 \(rounded up to the next rupee\)/);
  assert.doesNotMatch(plain(calc('money_suit', { amount: 1_00_000 }).computation), /rounded/);
  assert.match(plain(calc('money_suit', { amount: 101 }).computation), /rounded up to the next rupee/);
});

test('Sch II Art. 11(l): probate results mention the application fee and the contested case', () => {
  const notes = (calc('probate_standard', { amount: 5_00_000 }).notes ?? []).join(' ');
  assert.match(notes, /Article 11\(l\)/);
  assert.match(notes, /caveat/);
});

test('habeas corpus result carries the prisoner-only condition', () => {
  assert.match((calc('habeas_corpus', {}).notes ?? []).join(' '), /person in custody/);
});

test('breakdown names the value that was entered', () => {
  const labels = calc('insolvency_petition', { amount: 1_00_000 }).breakdown.map((s) => s.label);
  assert.ok(labels.includes('Compensation Claimed'));
  assert.ok(!labels.includes('Original Suit Value'));
});

test('Schedule I articles are named as Schedule I, once', () => {
  assert.equal(sectionWords('Art. 6'), 'Schedule I, Article 6');
  assert.equal(sectionWords('Sec 21 / Art. 1'), 'section 21 and Schedule I, Article 1');
  assert.equal(sectionWords('Sch II Art. 1'), 'Schedule II, Article 1');
  assert.deepEqual(getCourtFeeAnswerModel('money-recovery-suit')!.lawLinks.map((l) => l.label), ['Schedule I, Art. 1']);
  assert.equal(getSectionById('karnataka-court-fees-act-1958/schedule-i-article-6')!.number, 'I, Art. 6');
});

test('answer pages do not say the limitation calculator leaves out new suits', () => {
  for (const spec of COURT_FEE_ANSWERS) {
    assert.doesNotMatch(spec.limitation.text, /not the filing of a new suit|covers appeals, reviews/, spec.slug);
  }
  assert.match(getCourtFeeAnswer('possession-suit')!.trap!.text, /six months/);
});

test('public copy carries no internal research notes', () => {
  const labels = COURT_FEE_ANSWERS.flatMap((a) => a.trap?.sources.map((s) => s.label) ?? []);
  assert.ok(labels.every((l) => !l.startsWith('Thakkadi ')));
});

test('courts: section 50(2), section 12(1)(c), section 12A and a claim under the commercial minimum', () => {
  const notes = SUIT_COURT_BY_VALUE.notes.join(' ');
  assert.match(notes, /section 50\(2\)/);
  assert.match(notes, /section 12\(1\)\(c\)/);
  const opts = { commercial: true, smallCausesApplies: true };
  assert.match(courtForValue(5_00_000, 'elsewhere', opts).reason, /section 12A/);
  assert.match(courtForValue(2_50_000, 'elsewhere', opts).reason, /below Rs 3,00,000/);
});

test('money time limits include goods, services, deposits, notes and mortgages', () => {
  const articles = MONEY_TIME_LIMITS.map((r) => r.article);
  for (const a of ['14', '15', '18', '22', '35', '62']) assert.ok(articles.includes(`Article ${a}`), a);
});

test('Karnataka suit badges resolve in the library', () => {
  for (const ref of ['Sec 69(xii)', 'Sch II Art. 1', 'Sch II Art. 11(d)', 'Sch II Art. 18(1)', 'Sch II Art. 18(2)']) {
    assert.equal(parseLawReference(ref, 'karnataka-court-fees-act-1958').length, 1, ref);
  }
});

test('a typed zero stays in the box and an empty box stays empty', () => {
  assert.equal(amountBoxText(0, true), '0');
  assert.equal(amountBoxText(0, false), '');
  assert.equal(amountBoxText(undefined, true), '');
  assert.equal(amountBoxText(1_00_000, false), '1,00,000');
});
