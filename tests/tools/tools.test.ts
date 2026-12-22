import { formatLiveRupeeReadout } from '../../src/components/ui/CurrencyInput';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import sitemap from '../../src/app/sitemap';
import { VERIFICATION } from '../../src/data/verification';
import { COURT_FEE_ANSWERS } from '../../src/data/answers/court-fee-answers';
import { MONEY_COURT_BY_VALUE, SUIT_COURT_BY_VALUE } from '../../src/data/answers/court-by-value';
import { buildCourtFeeAnswer } from '../../src/lib/answers/court-fee-model';
import { courtByValueSentences } from '../../src/lib/answers/court-by-value-text';
import CourtFeeAnswerPage from '../../src/components/answers/CourtFeeAnswerPage';
import { calculateCourtFee } from '../../src/lib/court-fee/fee-engine/calculator';
import { CONSUMER_TIME_LIMITS, LAKH, CRORE, calculateConsumerFee, consumerFee, consumerForum } from '../../src/lib/consumer/consumer-fee';
import {
  DRT_REFUND_ROWS, calculateDrtFee, calculateDrtRefund, dratAppealFee, dratDeposit, recoveryApplicationFee, recoveryOfficerAppealFee, recoveryOfficerDeposit, reviewFinalOrderFee, sarfaesiFee,
} from '../../src/lib/drt/drt-fee';
import { calculateMoneyRecovery, simpleInterest, validateMoneyRecovery } from '../../src/lib/money-recovery/money-recovery';
import { courtForValue } from '../../src/data/karnataka-courts';
import { consumerFeeExamples, drtFeeExamples, moneyRecoveryExamples } from '../../src/lib/seo/examples';
import { PAGE_META, MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH, TITLE_SUFFIX } from '../../src/lib/seo/page-meta';

test('consumer fee: every band edge, on the edge and one rupee over', () => {
  const edges: [number, number, number][] = [
    // [edge, fee at the edge, fee one rupee above]
    [5 * LAKH, 0, 200],
    [10 * LAKH, 200, 400],
    [20 * LAKH, 400, 1_000],
    [50 * LAKH, 1_000, 2_000],
    [CRORE, 2_000, 2_500],
    [2 * CRORE, 2_500, 3_000],
    [4 * CRORE, 3_000, 4_000],
    [6 * CRORE, 4_000, 5_000],
    [8 * CRORE, 5_000, 6_000],
    [10 * CRORE, 6_000, 7_500],
  ];
  for (const [edge, at, above] of edges) {
    assert.equal(consumerFee(edge), at, `fee at ${edge}`);
    assert.equal(consumerFee(edge + 1), above, `fee at ${edge + 1}`);
  }
  assert.equal(consumerFee(1), 0);
  assert.equal(consumerFee(100 * CRORE), 7_500);
});

test('consumer forum: District to Rs 50 lakh, State to Rs 2 crore, National above', () => {
  assert.equal(consumerForum(50 * LAKH), 'District');
  assert.equal(consumerForum(50 * LAKH + 1), 'State');
  assert.equal(consumerForum(2 * CRORE), 'State');
  assert.equal(consumerForum(2 * CRORE + 1), 'National');
  assert.equal(consumerForum(5 * LAKH), 'District');
});

test('consumer: unfair contract split is State to Rs 10 crore, National above', () => {
  assert.equal(calculateConsumerFee(10 * CRORE).unfairContractForum, 'State');
  assert.equal(calculateConsumerFee(10 * CRORE + 1).unfairContractForum, 'National');
});

test('consumer: a value of zero or less is refused', () => {
  assert.throws(() => consumerFee(0), RangeError);
  assert.throws(() => consumerForum(-5), RangeError);
});

test('consumer: the time limits table has the ten steps from the Act and Regulations', () => {
  assert.equal(CONSUMER_TIME_LIMITS.length, 10);
  assert.match(CONSUMER_TIME_LIMITS[0].period, /^2 years/);
  assert.match(CONSUMER_TIME_LIMITS.find((t) => t.source === 'Section 41')!.period, /^45 days/);
});

test('DRT recovery application: worked values from the rules', () => {
  assert.equal(recoveryApplicationFee(10 * LAKH), 12_000);
  assert.equal(recoveryApplicationFee(20 * LAKH), 22_000);
  assert.equal(recoveryApplicationFee(50 * LAKH), 52_000);
  assert.equal(recoveryApplicationFee(10 * LAKH + 1), 13_000, 'a part of a lakh counts as a lakh');
});

test('DRT recovery application: the Rs 1,50,000 cap starts above Rs 1,47,00,000', () => {
  assert.equal(recoveryApplicationFee(1_47_00_000), 1_49_000);
  assert.equal(recoveryApplicationFee(1_47_00_001), 1_50_000);
  assert.equal(recoveryApplicationFee(5 * CRORE), 1_50_000);
});

test('DRT: counter-claim uses the same formula, and a recovery application below Rs 20 lakh is refused', () => {
  assert.equal(calculateDrtFee('counterclaim', 50 * LAKH).fee, 52_000);
  const below = calculateDrtFee('recovery', 19_99_999);
  assert.equal(below.belowThreshold, true);
  assert.equal(below.fee, null);
  assert.equal(calculateDrtFee('recovery', 20 * LAKH).belowThreshold, false);
});

test('DRT: review, interlocutory application and Recovery Officer appeal', () => {
  assert.equal(calculateDrtFee('review-interim').fee, 125);
  assert.equal(calculateDrtFee('interlocutory').fee, 250);
  assert.equal(reviewFinalOrderFee(20 * LAKH), 11_000);
  assert.equal(reviewFinalOrderFee(50 * LAKH), 15_000, 'half of 52,000 is capped at 15,000');
  assert.equal(recoveryOfficerAppealFee(9_99_999), 12_000);
  assert.equal(recoveryOfficerAppealFee(10 * LAKH), 20_000);
  assert.equal(recoveryOfficerAppealFee(30 * LAKH - 1), 20_000);
  assert.equal(recoveryOfficerAppealFee(30 * LAKH), 30_000);
});

test('DRAT appeal fee and deposit', () => {
  assert.equal(dratAppealFee(9_99_999), 12_000);
  assert.equal(dratAppealFee(10 * LAKH), 20_000);
  assert.equal(dratAppealFee(30 * LAKH), 30_000);
  assert.deepEqual(dratDeposit(40 * LAKH), { usual: 20 * LAKH, lowest: 10 * LAKH });
  const result = calculateDrtFee('drat-appeal', 40 * LAKH);
  assert.equal(result.fee, 30_000);
  assert.match(result.filing.timeLimit ?? '', /30 days/);
});

test('SARFAESI: borrower and other aggrieved party at 9 lakh, 10 lakh and 50 lakh', () => {
  assert.equal(sarfaesiFee(9 * LAKH, 'borrower'), 4_500);
  assert.equal(sarfaesiFee(9 * LAKH, 'other'), 1_125);
  assert.equal(sarfaesiFee(9 * LAKH + 1, 'borrower'), 5_000, 'part of a lakh counts as a lakh');
  assert.equal(sarfaesiFee(10 * LAKH, 'borrower'), 5_000);
  assert.equal(sarfaesiFee(10 * LAKH, 'other'), 1_250);
  assert.equal(sarfaesiFee(50 * LAKH, 'borrower'), 15_000);
  assert.equal(sarfaesiFee(50 * LAKH, 'other'), 6_250);
});

test('SARFAESI: caps of Rs 1,00,000 and Rs 50,000', () => {
  assert.equal(sarfaesiFee(3_90_00_000, 'borrower'), 1_00_000);
  assert.equal(sarfaesiFee(3_90_00_001, 'borrower'), 1_00_000);
  assert.equal(sarfaesiFee(3_89_00_000, 'borrower'), 99_750);
  assert.equal(sarfaesiFee(4 * CRORE, 'other'), 50_000);
  assert.equal(sarfaesiFee(4 * CRORE + 1, 'other'), 50_000);
  assert.equal(sarfaesiFee(10 * CRORE, 'other'), 50_000);
});

test('SARFAESI: section 18 appeal deposit, Recovery Officer Sec 30A deposit, Sec 31(h) <= 1 lakh warning, and DRT 2013/2026 refunds', () => {
  assert.equal(calculateDrtFee('sarfaesi-18-borrower', 50 * LAKH).fee, calculateDrtFee('sarfaesi-17-borrower', 50 * LAKH).fee);
  assert.equal(calculateDrtFee('sarfaesi-18-other', 50 * LAKH).fee, 6_250);
  assert.match(calculateDrtFee('sarfaesi-17-borrower', 50 * LAKH).filing.timeLimit ?? '', /45 days/);
  assert.match(calculateDrtFee('sarfaesi-18-borrower', 50 * LAKH).filing.timeLimit ?? '', /30 days/);
  const s18 = calculateDrtFee('sarfaesi-18-borrower', 50 * LAKH);
  assert.match(s18.filing.deposit ?? '', /50%.*25%/);
  assert.deepEqual(s18.deposit, { usual: 25 * LAKH, lowest: 12_50_000 });
  assert.equal(s18.sarfaesiInapplicable, false);

  // Sec 31(h) warning when SARFAESI debt <= Rs 1,00,000
  assert.equal(calculateDrtFee('sarfaesi-17-borrower', 1_00_000).sarfaesiInapplicable, true);
  assert.equal(calculateDrtFee('sarfaesi-18-borrower', 1_00_000).sarfaesiInapplicable, true);
  assert.equal(calculateDrtFee('sarfaesi-17-borrower', 1_00_001).sarfaesiInapplicable, false);

  // Sec 30A mandatory 50% deposit on Recovery Officer appeal
  const ro = calculateDrtFee('recovery-officer-appeal', 20 * LAKH);
  assert.deepEqual(ro.deposit, { usual: 10 * LAKH, lowest: 10 * LAKH });
  assert.deepEqual(recoveryOfficerDeposit(20 * LAKH), { usual: 10 * LAKH, lowest: 10 * LAKH });
  assert.match(ro.filing.deposit ?? '', /30A/);

  assert.equal(calculateDrtFee('sarfaesi-other-application').fee, 200);

  // DRT Refund of Court Fees Rules 2013 + May 2026 Amendment (G.S.R. 372(E))
  assert.equal(DRT_REFUND_ROWS.length, 2);
  assert.match(DRT_REFUND_ROWS[0].rule, /372\(E\)/);
  assert.equal(calculateDrtRefund(50_000, 'before_hearing'), 25_000);
  assert.equal(calculateDrtRefund(50_000, 'before_final_order'), 12_500);
});

test('money recovery: simple interest and total claim', () => {
  assert.equal(simpleInterest(1_00_000, 12, 24), 24_000);
  const r = calculateMoneyRecovery({ principal: 1_00_000, ratePercent: 12, years: 2, months: 0, place: 'elsewhere', commercial: false });
  assert.equal(r.interest, 24_000);
  assert.equal(r.totalClaim, 1_24_000);
  const none = calculateMoneyRecovery({ principal: 1_00_000, ratePercent: 0, years: 0, months: 0, place: 'elsewhere', commercial: false });
  assert.equal(none.totalClaim, 1_00_000);
});

test('money recovery: the court fee equals the existing Karnataka engine for the total claim', () => {
  for (const principal of [50_000, 1_00_000, 5_00_000, 10_00_000, 1_00_00_000]) {
    const r = calculateMoneyRecovery({ principal, ratePercent: 9, years: 1, months: 6, place: 'elsewhere', commercial: false });
    const engine = calculateCourtFee({ suitTypeId: 'money_suit', values: { amount: r.totalClaim } });
    assert.equal(r.courtFee, engine.fee);
    assert.equal(r.courtFeeSection, engine.section);
  }
});

test('money recovery: inputs are checked', () => {
  const base = { principal: 1_00_000, ratePercent: 12, years: 1, months: 0, place: 'elsewhere', commercial: false } as const;
  assert.equal(validateMoneyRecovery(base), null);
  assert.ok(validateMoneyRecovery({ ...base, principal: 0 }));
  assert.ok(validateMoneyRecovery({ ...base, ratePercent: -1 }));
  assert.ok(validateMoneyRecovery({ ...base, months: 12 }));
  assert.throws(() => calculateMoneyRecovery({ ...base, principal: -5 }), RangeError);
});

test('court by value: Bengaluru city and elsewhere, at each limit', () => {
  const plain = { commercial: false, smallCausesApplies: true };
  assert.equal(courtForValue(1_00_000, 'elsewhere', plain).court, 'Court of Small Causes (where established, else Civil Judge)');
  assert.equal(courtForValue(1_00_001, 'elsewhere', plain).court, 'Civil Judge (formerly Junior Division)');
  assert.equal(courtForValue(15_00_000, 'elsewhere', plain).court, 'Civil Judge (formerly Junior Division)');
  assert.equal(courtForValue(15_00_001, 'elsewhere', plain).court, 'Senior Civil Judge');
  assert.equal(courtForValue(2_00_000, 'bengaluru-city', plain).court, 'Court of Small Causes, Bengaluru');
  assert.equal(courtForValue(2_00_001, 'bengaluru-city', plain).court, 'City Civil Court, Bengaluru');
  assert.equal(courtForValue(5_00_00_000, 'bengaluru-city', plain).court, 'City Civil Court, Bengaluru');
  assert.equal(courtForValue(2_99_999, 'elsewhere', { commercial: true, smallCausesApplies: true }).court, 'Civil Judge (formerly Junior Division)');
  assert.match(courtForValue(3_00_000, 'elsewhere', { commercial: true, smallCausesApplies: true }).court, /Commercial Court/);
  assert.match(courtForValue(3_00_000, 'bengaluru-city', { commercial: true, smallCausesApplies: true }).court, /Commercial Court, Bengaluru/);
  assert.equal(courtForValue(1_00_000, 'elsewhere', { commercial: false, smallCausesApplies: false }).court, 'Civil Judge (formerly Junior Division)');
});

test('courtByValue is set on the answer pages where the rule is clear, and shown as plain sentences', () => {
  const withCourt = ['partition-suit', 'declaration-suit', 'injunction-suit', 'specific-performance', 'money-recovery-suit', 'cancellation-of-sale-deed', 'possession-suit', 'mortgage-suit'];
  const without = ['succession-certificate', 'probate', 'appeal', 'eviction-suit', 'review-application'];
  assert.deepEqual(COURT_FEE_ANSWERS.filter((a) => a.courtByValue).map((a) => a.slug).sort(), [...withCourt].sort());
  for (const slug of without) assert.equal(COURT_FEE_ANSWERS.find((a) => a.slug === slug)?.courtByValue, undefined, slug);
  for (const spec of COURT_FEE_ANSWERS.filter((a) => a.courtByValue)) {
    const html = renderToStaticMarkup(createElement(CourtFeeAnswerPage, { model: buildCourtFeeAnswer(spec) }));
    assert.ok(html.includes('Which court to file in'), spec.slug);
    assert.ok(html.includes('Civil Judge (formerly Junior Division)'), spec.slug);
    assert.ok(html.replace(/\u00a0/g, ' ').includes('Rs. 15,00,000'), spec.slug);
    assert.ok(html.includes('In Bengaluru city.'), spec.slug);
    assert.ok(html.includes('Commercial Court'), spec.slug);
  }
  for (const spec of COURT_FEE_ANSWERS.filter((a) => !a.courtByValue)) {
    assert.ok(!renderToStaticMarkup(createElement(CourtFeeAnswerPage, { model: buildCourtFeeAnswer(spec) })).includes('Which court to file in'), spec.slug);
  }
});

test('courtByValue rows: money suits start with Small Causes, other suits do not', () => {
  const plain = (lines: string[]) => lines.map((l) => l.replace(/\u00a0/g, ' '));
  assert.deepEqual(plain(courtByValueSentences(MONEY_COURT_BY_VALUE)), [
    'A suit valued up to Rs. 1,00,000 goes to the Court of Small Causes (where established, else Civil Judge).',
    'A suit valued above Rs. 1,00,000 and up to Rs. 15,00,000 goes to the Civil Judge (formerly Junior Division).',
    'A suit valued above Rs. 15,00,000 goes to the Senior Civil Judge.',
  ]);
  assert.deepEqual(plain(courtByValueSentences(SUIT_COURT_BY_VALUE)), [
    'A suit valued up to Rs. 15,00,000 goes to the Civil Judge (formerly Junior Division).',
    'A suit valued above Rs. 15,00,000 goes to the Senior Civil Judge.',
  ]);
  for (const cbv of [MONEY_COURT_BY_VALUE, SUIT_COURT_BY_VALUE]) {
    for (const text of [...courtByValueSentences(cbv), cbv.bengaluruCity, ...cbv.notes]) {
      assert.ok(!text.includes('—'), text);
      for (const sentence of text.split(/(?<=[.?!])\s+(?=[A-Z])/)) assert.ok(sentence.split(/\s+/).length < 20, `under 20 words: ${sentence}`);
    }
  }
});

test('the new tools are in the sitemap, with the check date', () => {
  const byUrl = new Map(sitemap().map((e) => [e.url, e]));
  for (const [path, tool] of [['consumer-court-fee-calculator', 'consumer-fee'], ['drt-fee-calculator', 'drt-fee'], ['money-recovery-calculator', 'money-recovery']] as const) {
    assert.equal(byUrl.get(`https://thakkadi.in/${path}`)?.lastModified, VERIFICATION[tool].checkedOn, path);
  }
});

test('every new tool has a verification record with official sources, dated 10 December 2026', () => {
  for (const tool of ['consumer-fee', 'drt-fee', 'money-recovery'] as const) {
    assert.equal(VERIFICATION[tool].checkedOn, '2026-12-10');
    assert.ok(VERIFICATION[tool].sources.length >= 2);
    assert.ok(VERIFICATION[tool].changes.length >= 2);
  }
  assert.match(VERIFICATION['drt-fee'].scope, /2003 Gazette was not found/);
  assert.match(VERIFICATION['drt-fee'].scope, /not confirmed/);
});

test('page titles and descriptions use the search words and stay inside the limits', () => {
  for (const key of ['consumer-fee', 'drt-fee', 'money-recovery'] as const) {
    const meta = PAGE_META[key];
    assert.ok((meta.title + TITLE_SUFFIX).length < MAX_TITLE_LENGTH, `${key} title`);
    assert.ok(meta.description.length < MAX_DESCRIPTION_LENGTH, `${key} description ${meta.description.length}`);
    assert.doesNotMatch(`${meta.title} ${meta.description}`, /—|–/);
  }
  assert.match(PAGE_META['consumer-fee'].title, /consumer court fee calculator/i);
  assert.match(PAGE_META['consumer-fee'].description, /consumer court fees/i);
  assert.match(PAGE_META['drt-fee'].title, /DRT fee calculator/i);
  assert.match(PAGE_META['drt-fee'].description, /DRT court fees/i);
  assert.match(PAGE_META['money-recovery'].title, /money recovery suit court fee karnataka/i);
});

test('worked examples come from the engines and match the spec values', () => {
  const drt = drtFeeExamples().items.join(' ');
  assert.ok(drt.includes('22,000'));
  assert.ok(drt.includes('52,000'));
  assert.ok(drt.includes('1,50,000'));
  const consumer = consumerFeeExamples().items;
  assert.equal(consumer.length, 3);
  assert.match(consumer[0], /Rs 200/);
  assert.match(consumer[1], /State Commission/);
  assert.match(consumer[2], /National Commission/);
  assert.equal(moneyRecoveryExamples().items.length, 3);
  for (const examples of [consumerFeeExamples(), drtFeeExamples(), moneyRecoveryExamples()]) {
    for (const text of [examples.lead, ...examples.items]) assert.ok(!text.includes('—'));
  }
});

test('the amount in words never says more than the amount typed', () => {
  assert.equal(formatLiveRupeeReadout(99_99_99_999), '= Rs. 99.99 Crore');
  assert.equal(formatLiveRupeeReadout(9_99_99_999), '= Rs. 9.99 Crore');
  assert.equal(formatLiveRupeeReadout(99_99_999), '= Rs. 99.99 Lakh');
  assert.equal(formatLiveRupeeReadout(1_15_000), '= Rs. 1.15 Lakh');
  assert.equal(formatLiveRupeeReadout(10_00_00_000), '= Rs. 10 Crore');
});
