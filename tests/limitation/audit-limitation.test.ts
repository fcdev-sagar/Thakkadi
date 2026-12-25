import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays, format, parseISO } from 'date-fns';
import { LIMITATION_RULES } from '../../src/data/limitation-rules';
import { LIMITATION_FAQS } from '../../src/data/faqs/limitation-faqs';
import { applyCovidOrder } from '../../src/lib/limitation/covid';
import { calculateFiling } from '../../src/lib/limitation/filing-engine';
import { calculateLimitation } from '../../src/lib/limitation/limitation-engine';
import { coverageNote } from '../../src/data/limitation-rules';
import type { FilingInput } from '../../src/types/filing';

const byId = (input: FilingInput, id: string) => {
  const found = calculateFiling(input).deadlines.find((d) => d.id === id);
  assert.ok(found, `deadline ${id}`);
  return found;
};
const cheque = (noticeReceivedDate: string): FilingInput => ({
  path: 'cheque',
  chequeDate: '2022-01-01',
  returnMemoDate: '2022-02-01',
  noticeReceivedDate,
});

/** Every start day from 15 March 2020 to 28 February 2022. */
const WINDOW_STARTS = Array.from({ length: 716 }, (_, i) => format(addDays(parseISO('2020-03-15'), i), 'yyyy-MM-dd'));

const assertNeverEarlier = (ends: readonly string[], starts: readonly string[]) => {
  ends.forEach((end, i) => {
    if (i > 0) assert.ok(end >= ends[i - 1], `start ${starts[i]} ends ${end}, before ${ends[i - 1]}`);
  });
};

// ── 1. Demand notice is not a court filing ──────────────────────────────────
test('cheque demand notice is not moved for a Sunday (section 4 covers court filings only)', () => {
  const notice = byId({ path: 'cheque', chequeDate: '2025-06-15', returnMemoDate: '2025-06-20' }, 'cheque-notice');
  assert.equal(notice.lastDate, '2025-07-20'); // Sunday
  assert.equal(notice.nextWorkingDate, undefined);
  assert.match(notice.notes.map((n) => n.text).join(' '), /not a court filing/);
});

// ── 2. Month and year periods that start inside the COVID window ────────────
test('a month or year period starting inside the window is not clipped to day 28', () => {
  const end = (start: string) => (input: FilingInput, id: string) => byId(input, id).lastDate ?? start;
  assert.equal(end('')({ path: 'consumer', causeDate: '2021-06-01' }, 'consumer-complaint'), '2024-02-29');
  // Cause of action 5 February 2022 (15 days from 21 January): one month from 1 March 2022.
  assert.equal(format(applyCovidOrder(parseISO('2022-02-05'), (s) => new Date(s.getFullYear(), s.getMonth() + 1, s.getDate())).end, 'yyyy-MM-dd'), '2022-03-31');
});

test('section 34 never shows later than the date the Supreme Court took (My Preferred Transformation)', () => {
  const input: FilingInput = { path: 'arbitration', kind: 's34', startDate: '2022-02-14' };
  assert.equal(byId(input, 'arb-34').lastDate, '2022-05-29');
  assert.equal(byId(input, 'arb-34-extra').lastDate, '2022-06-28');
  assert.match(byId(input, 'arb-34').covidNote ?? '', /90 days from 1 March 2022/);
});

test('section 34 and 2 year periods: a later start never gives an earlier end, on every start day in the window', () => {
  assertNeverEarlier(WINDOW_STARTS.map((startDate) => byId({ path: 'arbitration', kind: 's34', startDate }, 'arb-34').lastDate!), WINDOW_STARTS);
  assertNeverEarlier(WINDOW_STARTS.map((causeDate) => byId({ path: 'consumer', causeDate }, 'consumer-complaint').lastDate!), WINDOW_STARTS);
});

// The order itself gives 90 days only where time would have run out inside the window, so a 1 month
// period steps down once, at that line. On each side of it a later start never ends earlier.
test('1 month and 3 month periods: monotonic on each side of the 90-day line, on every start day in the window', () => {
  for (const months of [1, 3]) {
    const endFrom = (s: Date) => { const d = new Date(s); d.setMonth(d.getMonth() + months, 1); d.setDate(Math.min(s.getDate(), new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return d; };
    for (const endedInside of [true, false]) {
      const starts = WINDOW_STARTS.filter((s) => (format(endFrom(parseISO(s)), 'yyyy-MM-dd') <= '2022-02-28') === endedInside);
      assertNeverEarlier(starts.map((s) => format(applyCovidOrder(parseISO(s), endFrom).end, 'yyyy-MM-dd')), starts);
    }
  }
});

// ── 3. The drawer's 15 days ─────────────────────────────────────────────────
test("the drawer's 15 days leave out the COVID window (para 5(IV)), without the 90-day minimum", () => {
  const input = cheque('2022-02-20');
  const payment = byId(input, 'cheque-payment');
  assert.equal(payment.lastDate, '2022-03-15');
  assert.match(payment.covidNote ?? '', /10 January 2022/);
  const complaint = byId(input, 'cheque-complaint');
  assert.equal(complaint.startDate, '2022-03-16');
  assert.equal(complaint.lastDate, '2022-04-16');
});

// ── 6. Criminal appeal to the Supreme Court ─────────────────────────────────
test('criminal appeal without a certificate is dated from the judgment; the certificate route waits (SC Rules Order XX rule 1)', () => {
  const run = (certificateDate?: string) =>
    calculateLimitation({ caseType: 'criminal', courtLevel: 'high_court', judgmentType: 'final', judgmentDate: '2025-06-01', certificateDate })
      .options.filter((o) => o.action === 'appeal');
  const waiting = run();
  assert.equal(waiting.length, 2);
  assert.ok(waiting.every((o) => o.alternativeGroup === 'criminal_hc_appeal_sc'));
  assert.deepEqual(waiting.map((o) => o.lastDate).sort(), ['2025-07-31', null].sort());
  assert.deepEqual(run('2025-07-01').map((o) => o.lastDate).sort(), ['2025-07-31', '2025-08-30']); // 30 August is a Saturday, not moved
});

// ── 7. Outer limit still alive on 15 March 2020 ─────────────────────────────
test('section 34 outer limit alive on 15 March 2020 keeps the earlier date and names the ruling against it', () => {
  const extra = byId({ path: 'arbitration', kind: 's34', startDate: '2019-12-01' }, 'arb-34-extra');
  assert.equal(extra.lastDate, '2020-03-31');
  assert.match(extra.notes.map((n) => n.text).join(' '), /Aditya Khaitan/);
  const earlier = byId({ path: 'arbitration', kind: 's34', startDate: '2019-10-01' }, 'arb-34-extra');
  assert.doesNotMatch(earlier.notes.map((n) => n.text).join(' '), /Aditya Khaitan/);
});

// ── 8. Days that the 90-day minimum swallows ────────────────────────────────
test('the result says so when added days do not move a 90-day COVID date', () => {
  const option = calculateLimitation({
    caseType: 'civil', courtLevel: 'district_court', judgmentType: 'final', judgmentDate: '2020-03-01',
    certifiedCopy: { appliedDate: '2022-05-20', readyDate: '2022-05-25' },
  }).options.find((o) => o.action === 'appeal');
  assert.match(option?.covidNote ?? '', /6 extra days do not move this date/);
});

// ── 9. Consumer appeal copy note ────────────────────────────────────────────
test('consumer appeal note says what the Supreme Court held about a late copy', () => {
  const appeal = byId({ path: 'consumer', causeDate: '2024-04-15', orderDate: '2025-06-01', orderKind: 'district' }, 'consumer-appeal');
  assert.match(appeal.notes.map((n) => n.text).join(' '), /Housing Board/);
});

// ── 10. What is not covered ─────────────────────────────────────────────────
test('results say which appeals are not shown where leaving them out could mislead', () => {
  assert.match(coverageNote('civil', 'district_court', 'interim') ?? '', /Order XLIII/);
  assert.match(coverageNote('criminal', 'sessions_court', 'final') ?? '', /acquittal/);
  assert.match(coverageNote('writ', 'high_court', 'final') ?? '', /Article 117/);
  assert.match(coverageNote('civil', 'consumer_district', 'final') ?? '', /revision/);
  assert.equal(coverageNote('civil', 'district_court', 'final'), undefined);
});

// ── 11. Small statements ────────────────────────────────────────────────────
test('slander, instalment notes, possession and the courts FAQ', () => {
  const basis = byId({ path: 'suit', articleId: 'note_instalments', startDate: '2025-01-01' }, 'note_instalments').basis;
  assert.match(basis, /^Articles 36 and 37/);
  const faq = LIMITATION_FAQS.at(-1)!.answer;
  assert.doesNotMatch(faq, /District and State/);
  assert.equal(new Set(LIMITATION_RULES.map((r) => r.fromCourt)).size, 12);
});

test('the possession suit result repeats the six month limit of section 6', () => {
  const result = calculateFiling({ path: 'suit', articleId: 'possession_previous', startDate: '2026-03-10' } as FilingInput);
  assert.ok(result.deadlines[0].notes.some((n) => n.text.includes('within 6 months')));
});
