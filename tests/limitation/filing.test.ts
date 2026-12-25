import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SUIT_ARTICLES, SUIT_ARTICLES_BY_ID, UNNAMED_SUITS } from '../../src/data/limitation-suits';
import { calculateFiling } from '../../src/lib/limitation/filing-engine';
import { calculateLimitation } from '../../src/lib/limitation/limitation-engine';
import type { FilingDeadline, FilingInput } from '../../src/types/filing';

// Sources: Limitation Act 1963 Schedule (project copy), NI Act ss.138 and 142, Consumer Protection Act 2019,
// Karnataka Act 40 of 2025, Arbitration Act s.34, Borse Brothers (SC, 19 Mar 2021) and the SC order of 10 Jan 2022.
// Research: research/thakkadi-seo/build/tools-and-limitation.md, checked 2026-12-10.

const one = (input: FilingInput): FilingDeadline => calculateFiling(input).deadlines[0];
const byId = (input: FilingInput, id: string): FilingDeadline => {
  const found = calculateFiling(input).deadlines.find((d) => d.id === id);
  assert.ok(found, `deadline ${id}`);
  return found;
};

// article id -> [article number, years, words that must appear in the "time starts" event]
const SPEC: Record<string, [string, number, RegExp]> = {
  money_lent: ['19', 3, /loan is made/],
  money_lent_cheque: ['20', 3, /cheque is paid/],
  money_lent_on_demand: ['21', 3, /loan is made/],
  deposit_on_demand: ['22', 3, /demand is made/],
  goods_sold: ['14', 3, /delivered/],
  goods_sold_credit: ['15', 3, /credit period ends/],
  work_done: ['18', 3, /work is done/],
  rent_arrears: ['52', 3, /arrears become due/],
  note_fixed_date: ['31', 3, /falls due/],
  note_after_sight: ['34', 3, /fixed time expires/],
  note_on_demand: ['35', 3, /date of the note/],
  note_instalments: ['36 and 37', 3, /instalment falls due/],
  specific_performance: ['54', 3, /date fixed for performance/],
  breach_of_contract: ['55', 3, /contract is broken/],
  declaration: ['58', 3, /right to sue first arises/],
  cancellation: ['59', 3, /first become known/],
  possession_previous: ['64', 12, /dispossessed/],
  possession_title: ['65', 12, /adverse/],
  landlord_possession: ['67', 12, /tenancy is determined/],
  mortgage_redeem: ['61(a)', 30, /right to redeem/],
  mortgage_foreclose: ['63(a)', 30, /mortgage becomes due/],
  money_charged: ['62', 12, /becomes due/],
  joint_family_share: ['110', 12, /exclusion becomes known/],
  libel: ['75', 1, /libel is published/],
  slander: ['76', 1, /words are spoken/],
  malicious_prosecution: ['74', 1, /acquitted/],
  false_imprisonment: ['73', 1, /imprisonment ends/],
  residuary: ['113', 3, /right to sue accrues/],
};

test('every suit article has the period, article number and start event from the Schedule', () => {
  assert.equal(SUIT_ARTICLES.length, Object.keys(SPEC).length);
  for (const [id, [article, years, event]] of Object.entries(SPEC)) {
    const a = SUIT_ARTICLES_BY_ID.get(id);
    assert.ok(a, id);
    assert.equal(a.article, article, id);
    assert.equal(a.years, years, id);
    assert.match(a.startEvent, event, id);
    const d = one({ path: 'suit', articleId: id, startDate: '2022-04-01' });
    assert.equal(d.period, years === 1 ? '1 year' : `${years} years`, id);
    assert.equal(d.lastDate, `${2022 + years}-04-01`, id);
    assert.match(d.basis, new RegExp(`Articles? ${article.replace(/[()]/g, '\\$&')},`), id);
    assert.match(d.startEvent, event, id);
  }
});

test('partition and injunction give no date and say an advocate should decide', () => {
  for (const id of ['partition', 'injunction'] as const) {
    assert.ok(UNNAMED_SUITS.some((s) => s.id === id));
    const result = calculateFiling({ path: 'suit', articleId: id, startDate: '2023-01-10' });
    assert.equal(result.deadlines.length, 0);
    const text = result.facts.flatMap((f) => f.notes).map((n) => n.text).join(' ');
    assert.match(text, /advocate/);
    assert.match(text, /Article 113/);
    assert.doesNotMatch(text, /rulings|courts have/i, 'no claim about rulings without naming one');
  }
});

test('section 14 adds the days spent in the wrong court, counting the first and last day', () => {
  const plain = one({ path: 'suit', articleId: 'money_lent', startDate: '2023-01-10' });
  assert.equal(plain.lastDate, '2026-01-10');
  const d = one({ path: 'suit', articleId: 'money_lent', startDate: '2023-01-10', wrongCourtFrom: '2023-06-01', wrongCourtTo: '2023-08-31' });
  assert.equal(d.lastDate, '2026-04-12'); // 92 days: 1 June to 31 August inclusive
  assert.match(d.notes.map((n) => n.text).join(' '), /92 days/);
});

test('section 17 starts time on the day of discovery, never earlier than the event', () => {
  const d = one({ path: 'suit', articleId: 'cancellation', startDate: '2023-05-01', discoveryDate: '2023-09-15' });
  assert.equal(d.lastDate, '2026-09-15');
  assert.throws(() => calculateFiling({ path: 'suit', articleId: 'cancellation', startDate: '2023-05-01', discoveryDate: '2023-04-01' }));
});

test('sections 18 and 19 restart time only for an acknowledgment made before time ran out', () => {
  const restarted = one({ path: 'suit', articleId: 'money_lent', startDate: '2022-04-01', acknowledgmentDate: '2024-12-15' });
  assert.equal(restarted.lastDate, '2027-12-15');
  const late = one({ path: 'suit', articleId: 'money_lent', startDate: '2022-04-01', acknowledgmentDate: '2025-06-01' });
  assert.equal(late.lastDate, '2025-04-01');
  assert.match(late.notes.map((n) => n.text).join(' '), /left out/);
});

test('a last day on a Sunday is shown as the day the period ends, with the next working day beside it (section 4)', () => {
  const d = one({ path: 'suit', articleId: 'money_lent', startDate: '2023-01-11' }); // ends Sunday 11 Jan 2026
  assert.equal(d.lastDate, '2026-01-11');
  assert.equal(d.nextWorkingDate, '2026-01-12');
});

test('a last day on a Saturday is not moved, because many courts sit on Saturdays; the result says so', () => {
  const r = calculateFiling({ path: 'suit', articleId: 'money_lent', startDate: '2023-01-10' }); // ends Saturday 10 Jan 2026
  assert.equal(r.deadlines[0].lastDate, '2026-01-10');
  assert.equal(r.deadlines[0].nextWorkingDate, undefined);
  assert.match(r.notices.join(' '), /is a Saturday/);
});

test('two dates in the same uncovered year give one court-holiday notice, not two', () => {
  const r = calculateFiling({ path: 'arbitration', kind: 's34', startDate: '2026-10-10' }); // 10 Jan and 9 Feb 2027
  const yearNotices = r.notices.filter((n) => /holidays for 2027/.test(n));
  assert.equal(yearNotices.length, 1);
  assert.doesNotMatch(yearNotices[0], /Section 4 still applies/, 'the extra 30 days do not get section 4');
});

test('results after 2026 say court holidays for that year are not included, while 2026 is covered', () => {
  const r = calculateFiling({ path: 'suit', articleId: 'money_lent', startDate: '2024-01-11' }); // ends 11 Jan 2027 (Monday)
  assert.match(r.notices.join(' '), /holidays for 2027 are not included/);
  assert.match(r.notices.join(' '), /Section 4 still applies/);
  const covered2026 = calculateFiling({ path: 'suit', articleId: 'money_lent', startDate: '2023-06-12' }); // ends Friday 12 June 2026
  assert.equal(covered2026.notices.length, 0, 'a 2026 weekday date is covered by the 2026 list');
  const early = calculateFiling({ path: 'suit', articleId: 'money_lent', startDate: '2021-06-10' });
  assert.equal(early.notices.length, 0, 'a 2024 date is covered by the 2024 list');
});

// ---- COVID-19 order of 10 January 2022 ----

test('COVID: time that would have ended inside the window gets 90 days from 1 March 2022', () => {
  const d = one({ path: 'suit', articleId: 'money_lent', startDate: '2017-03-20' }); // would end 20 March 2020
  assert.equal(d.lastDate, '2022-05-29');
  assert.equal(d.nextWorkingDate, '2022-05-30');
  assert.match(d.covidNote ?? '', /90 days from 1 March 2022/);
});

test('COVID: the balance left on 3 October 2021 runs from 1 March 2022', () => {
  const d = one({ path: 'suit', articleId: 'money_lent', startDate: '2019-12-01' }); // would end 1 Dec 2022
  assert.equal(d.lastDate, '2024-11-16'); // 992 days were left on 14 March 2020; 28 Feb 2022 + 992 days
  assert.match(d.covidNote ?? '', /balance/);
});

test('COVID: time that starts inside the window runs from 1 March 2022', () => {
  const d = one({ path: 'suit', articleId: 'money_lent', startDate: '2021-06-01' });
  assert.equal(d.lastDate, '2025-02-28');
  assert.match(d.covidNote ?? '', /starts on 1 March 2022/);
});

test('COVID: time filed wholly after the window is not touched and shows no COVID line', () => {
  const d = one({ path: 'suit', articleId: 'money_lent', startDate: '2023-05-10' });
  assert.equal(d.lastDate, '2026-05-10');
  assert.equal(d.covidNote, undefined);
  const before = one({ path: 'suit', articleId: 'libel', startDate: '2019-01-10' }); // ended 10 Jan 2020, before the window
  assert.equal(before.lastDate, '2020-01-10');
  assert.equal(before.covidNote, undefined);
});

test('COVID also applies to the existing after-judgment path', () => {
  const result = calculateLimitation({ caseType: 'civil', courtLevel: 'district_court', judgmentType: 'final', judgmentDate: '2020-03-20' });
  const appeal = result.options.find((o) => o.action === 'appeal');
  assert.equal(appeal?.lastDate, '2022-05-30'); // 90 days from 1 March 2022 ends Sunday 29 May, so section 4 gives Monday 30 May
  assert.match(appeal?.covidNote ?? '', /10 January 2022/);
});

// ---- cheque bounce ----

test('cheque bounce timeline on a worked example (notice received 20 February 2025)', () => {
  const input: FilingInput = { path: 'cheque', chequeDate: '2025-01-10', returnMemoDate: '2025-02-03', noticeReceivedDate: '2025-02-20' };
  assert.equal(byId(input, 'cheque-presentation').lastDate, '2025-04-10');
  assert.equal(byId(input, 'cheque-notice').lastDate, '2025-03-05');
  assert.equal(byId(input, 'cheque-notice').period, '30 days');
  assert.equal(byId(input, 'cheque-payment').lastDate, '2025-03-07');
  assert.equal(byId(input, 'cheque-payment').period, '15 days');
  const complaint = byId(input, 'cheque-complaint');
  assert.equal(complaint.startDate, '2025-03-08');
  assert.equal(complaint.lastDate, '2025-04-08');
  assert.equal(complaint.period, '1 month');
  assert.ok(!complaint.assumed);
  const facts = calculateFiling(input).facts.flatMap((f) => f.notes).map((n) => n.text).join(' ');
  assert.match(facts, /142\(2\)\(a\)/);
  assert.match(facts, /142\(2\)\(b\)/);
});

test('cheque bounce without a notice receipt date assumes the latest case and says so', () => {
  const input: FilingInput = { path: 'cheque', chequeDate: '2025-01-10', returnMemoDate: '2025-02-03' };
  const payment = byId(input, 'cheque-payment');
  assert.equal(payment.lastDate, '2025-03-20'); // notice assumed received on 5 March
  assert.equal(payment.assumed, true);
  assert.equal(byId(input, 'cheque-complaint').startDate, '2025-03-21');
  assert.equal(byId(input, 'cheque-complaint').lastDate, '2025-04-21');
  assert.match(byId(input, 'cheque-complaint').notes[0].text, /did not enter/);
});

test('cheque dated before 1 April 2012 uses the six months of section 138', () => {
  assert.equal(byId({ path: 'cheque', chequeDate: '2011-08-10', returnMemoDate: '2011-09-01' }, 'cheque-presentation').lastDate, '2012-02-10');
});

test('cheque rulings are named: early complaint (Yogendra) and the excluded day (Econ Antri)', () => {
  const complaint = byId({ path: 'cheque', chequeDate: '2025-01-10', returnMemoDate: '2025-02-03', noticeReceivedDate: '2025-02-20' }, 'cheque-complaint');
  assert.match(complaint.notes.map((n) => n.text).join(' '), /Econ Antri.*\(2014\) 11 SCC 769\)/);
  assert.doesNotMatch(complaint.notes.map((n) => n.text).join(' '), /Yogendra/);
  const payment = byId({ path: 'cheque', chequeDate: '2025-01-10', returnMemoDate: '2025-02-03', noticeReceivedDate: '2025-02-20' }, 'cheque-payment');
  assert.match(payment.notes.map((n) => n.text).join(' '), /Yogendra Pratap Singh/);
});

// ---- consumer ----

test('consumer complaint: two years from the cause of action, then the periods after a District Commission order (no ex parte set-aside)', () => {
  const input: FilingInput = { path: 'consumer', causeDate: '2024-04-15', orderDate: '2025-06-01', orderKind: 'district' };
  assert.equal(byId(input, 'consumer-complaint').lastDate, '2026-04-15');
  assert.equal(byId(input, 'consumer-complaint').basis, 'Section 69, Consumer Protection Act, 2019');
  assert.equal(byId(input, 'consumer-appeal').lastDate, '2025-07-16');
  assert.equal(byId(input, 'consumer-review').lastDate, '2025-07-01');
  assert.equal(byId(input, 'consumer-revision').lastDate, '2025-08-30');
  assert.equal(calculateFiling(input).deadlines.some((d) => d.id === 'consumer-setaside'), false);
});

test('consumer appeals: 45 days to the State, 30 to the National, 30 to the Supreme Court', () => {
  const days = (orderKind: 'district' | 'state' | 'national') =>
    byId({ path: 'consumer', causeDate: '2024-04-15', orderDate: '2025-06-01', orderKind }, 'consumer-appeal').period;
  assert.deepEqual([days('district'), days('state'), days('national')], ['45 days', '30 days', '30 days']);
});

// ---- written statement ----

test('written statement in a Karnataka suit filed from 5 June 2025: 120 days, late only in rare cases', () => {
  const input: FilingInput = { path: 'written', kind: 'karnataka', suitFiledDate: '2025-07-10', serviceDate: '2025-08-01' };
  assert.equal(byId(input, 'ws-30').lastDate, '2025-08-31');
  const last = byId(input, 'ws-120');
  assert.equal(last.lastDate, '2025-11-29');
  assert.match(last.basis, /Karnataka Act 40 of 2025/);
  assert.match(last.what, /exceptionally rare cases/);
  assert.match(last.notes.map((n) => n.text).join(' '), /Basavaraj S\./);
});

test('written statement in a Karnataka suit filed before 5 June 2025 keeps the old 30 and 90 days, even with a later summons', () => {
  const r = calculateFiling({ path: 'written', kind: 'karnataka', suitFiledDate: '2025-05-02', serviceDate: '2025-08-01' });
  assert.deepEqual(r.deadlines.map((d) => d.id), ['ws-30', 'ws-90']);
  assert.equal(r.facts[0].title, 'Suit filed before 5 June 2025');
  assert.match(r.facts[0].notes[0].text, /only suits filed from 5 June 2025/);
});

test('written statement periods: ordinary 30 and 90, commercial 120, DRT 30 and 45, consumer 30 and 45', () => {
  const ids = (kind: 'ordinary' | 'commercial' | 'drt' | 'consumer') =>
    calculateFiling({ path: 'written', kind, serviceDate: '2026-01-05' }).deadlines.map((d) => [d.id, d.lastDate]);
  assert.deepEqual(ids('ordinary'), [['ws-30', '2026-02-04'], ['ws-90', '2026-04-05']]);
  assert.deepEqual(ids('commercial'), [['ws-30', '2026-02-04'], ['ws-120', '2026-05-05']]);
  assert.deepEqual(ids('drt'), [['ws-30', '2026-02-04'], ['ws-drt-max', '2026-02-19']]);
  assert.deepEqual(ids('consumer'), [['ws-30', '2026-02-04'], ['ws-45', '2026-02-19']]);
});

test('commercial suit written statement says the right is forfeited after 120 days', () => {
  const last = calculateFiling({ path: 'written', kind: 'commercial', serviceDate: '2026-01-05' }).deadlines[1];
  assert.match(last.what, /forfeited/);
});

// ---- arbitration ----

test('arbitration section 34: three months, then 30 days the court may allow, not thereafter', () => {
  const input: FilingInput = { path: 'arbitration', kind: 's34', startDate: '2025-03-10' };
  assert.equal(byId(input, 'arb-34').lastDate, '2025-06-10');
  assert.equal(byId(input, 'arb-34').period, '3 months');
  assert.equal(byId(input, 'arb-34-extra').lastDate, '2025-07-10');
  assert.match(byId(input, 'arb-34-extra').notes[0].text, /not thereafter/);
  assert.ok(byId(input, 'arb-34').notes.some((n) => /Rajpath Contractors, \(2024\) 7 SCC 257/.test(n.text)), 'calendar months names its ruling');
});

test('arbitration section 37 follows Borse Brothers', () => {
  const run = (kind: 's37_commercial' | 's37_high_court' | 's37_other_court' | 's37_within_high_court') =>
    byId({ path: 'arbitration', kind, startDate: '2025-03-10' }, 'arb-37').lastDate;
  assert.equal(run('s37_commercial'), '2025-05-09');
  assert.equal(run('s37_high_court'), '2025-06-08');
  assert.equal(run('s37_other_court'), '2025-04-09');
  assert.equal(run('s37_within_high_court'), '2025-04-09');
});

// ---- Bengaluru City Civil Court ----

test('City Civil Court, Bengaluru: appeal to the High Court in 90 days, section 9 of the 1979 Act', () => {
  const result = calculateLimitation({ caseType: 'civil', courtLevel: 'city_civil_court', judgmentType: 'final', judgmentDate: '2025-03-10' });
  const appeal = result.options.find((o) => o.action === 'appeal');
  assert.equal(appeal?.forum, 'High Court');
  assert.equal(appeal?.limitationDays, 90);
  assert.match(appeal?.lawReference ?? '', /Section 9, Bangalore City Civil Court Act/);
  assert.equal(appeal?.lastDate, '2025-06-09'); // 90 days ends Sunday 8 June, section 4 gives Monday
});

test('input checks: no future dates, no cheque memo before the cheque', () => {
  assert.throws(() => calculateFiling({ path: 'suit', articleId: 'money_lent', startDate: '2999-01-01' }));
  assert.throws(() => calculateFiling({ path: 'cheque', chequeDate: '2025-02-01', returnMemoDate: '2025-01-01' }));
});
