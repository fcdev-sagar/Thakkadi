import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays, differenceInDays, format, startOfDay } from 'date-fns';
import { LIMITATION_RULES } from '../../src/data/limitation-rules';
import {
  calculateCopyExclusionDays,
  calculateLastDate,
  holidayNotice,
  isCourtHoliday,
  validateDates,
} from '../../src/lib/limitation/date-calculator';
import { calculateFiling } from '../../src/lib/limitation/filing-engine';
import { buildDeadline, parse } from '../../src/lib/limitation/filing/deadline';
import { calculateLimitation } from '../../src/lib/limitation/limitation-engine';
import type { FilingInput } from '../../src/types/filing';

const byId = (input: FilingInput, id: string) => {
  const found = calculateFiling(input).deadlines.find((d) => d.id === id);
  assert.ok(found, `deadline ${id}`);
  return found;
};

// ── 1. Arbitration Sec. 34(3) 30-day proviso ─────────────────────────────────

test('arbitration s.34(3) proviso: no Section 4 holiday extension when 30th day falls on Sunday or holiday', () => {
  // Award received 2025-03-13 -> 3 months = 2025-06-13 (Friday), + 30 days = 2025-07-13 (Sunday)
  const input: FilingInput = { path: 'arbitration', kind: 's34', startDate: '2025-03-13' };
  const main = byId(input, 'arb-34');
  const extra = byId(input, 'arb-34-extra');
  assert.equal(main.lastDate, '2025-06-13');
  assert.equal(extra.lastDate, '2025-07-13'); // Sunday
  assert.equal(extra.nextWorkingDate, undefined, 'Section 4 must NOT extend the 30-day condonable proviso (Assam Urban / Bhimashankar / My Preferred Transformation)');

  // Contrast: when the 3-month prescribed period itself falls on Sunday, Section 4 DOES apply
  // Award received 2025-03-08 -> 3 months = 2025-06-08 (Sunday) -> nextWorkingDate = 2025-06-09 (Monday)
  const sundayMain = byId({ path: 'arbitration', kind: 's34', startDate: '2025-03-08' }, 'arb-34');
  assert.equal(sundayMain.lastDate, '2025-06-08');
  assert.equal(sundayMain.nextWorkingDate, '2025-06-09');
});

test('holidayNotice does NOT give Section 4 reopening advice for arb-34-extra, cheque-presentation, cheque-payment, or written statement', () => {
  // Award received 2025-03-12 -> arb-34 = 2025-06-12 (Thu), arb-34-extra = 2025-07-12 (Saturday)
  const arbSat = calculateFiling({ path: 'arbitration', kind: 's34', startDate: '2025-03-12' });
  assert.equal(arbSat.deadlines[1].lastDate, '2025-07-12');
  assert.match(arbSat.notices.join(' '), /file on the Friday before/);
  assert.doesNotMatch(arbSat.notices.join(' '), /filing on the day it reopens is in time/);

  // Cheque dated 2025-01-12 -> cheque-presentation = 2025-04-12 (Saturday); memo 2025-02-03 -> notice 2025-03-05 (Wed);
  // noticeReceived 2025-02-13 -> payment = 2025-02-28 (Fri), cause = 2025-03-01, complaint = 2025-04-01 (Tue)
  const chequeSat = calculateFiling({
    path: 'cheque',
    chequeDate: '2025-01-12',
    returnMemoDate: '2025-02-03',
    noticeReceivedDate: '2025-02-13',
  });
  assert.equal(chequeSat.deadlines[0].lastDate, '2025-04-12'); // Saturday
  assert.match(chequeSat.notices.join(' '), /file on the Friday before/);
  assert.doesNotMatch(chequeSat.notices.join(' '), /filing on the day it reopens is in time/);

  // Written statement ending on Saturday: 2026-01-03 + 30 days = 2026-02-02 (Mon), + 90 days = 2026-04-03 (Good Friday),
  // try serviceDate 2026-01-08 -> ws-30 = 2026-02-07 (Saturday), ws-90 = 2026-04-08 (Wed)
  const wsSat = calculateFiling({ path: 'written', kind: 'ordinary', serviceDate: '2026-01-08' });
  assert.equal(wsSat.deadlines[0].lastDate, '2026-02-07');
  assert.match(wsSat.notices.join(' '), /file on the Friday before/);
  assert.doesNotMatch(wsSat.notices.join(' '), /filing on the day it reopens is in time/);
});

test('arbitration s.34(3) COVID interaction: arb-34-extra adds 30 days on top of arb-34 COVID end (My Preferred Transformation)', () => {
  // Award received 2020-01-15 -> 3 months would end 2020-04-15 (inside COVID) -> Direction III gives 2022-05-29
  // arb-34-extra MUST be 2022-05-29 + 30 days = 2022-06-28 (NOT collapsed to 2022-05-29!)
  const input: FilingInput = { path: 'arbitration', kind: 's34', startDate: '2020-01-15' };
  const main = byId(input, 'arb-34');
  const extra = byId(input, 'arb-34-extra');
  assert.equal(main.lastDate, '2022-05-29');
  assert.equal(main.nextWorkingDate, '2022-05-30');
  assert.equal(extra.lastDate, '2022-06-28');
  assert.match(extra.covidNote ?? '', /My Preferred Transformation/);

  // Award received inside COVID near end of window: 2022-01-15 -> ordinary 3m = 2022-04-15 (after window)
  // The Supreme Court took 29 May 2022 for an award received 14 February 2022 (My Preferred Transformation,
  // 2025 INSC 56, paras 4 and 13), so a later award cannot end earlier: 29 May, then 28 June.
  const lateCovid: FilingInput = { path: 'arbitration', kind: 's34', startDate: '2022-01-15' };
  assert.equal(byId(lateCovid, 'arb-34').lastDate, '2022-05-29');
  assert.equal(byId(lateCovid, 'arb-34-extra').lastDate, '2022-06-28');

  // Sagufa Ahmed check: 3-month prescribed period expired BEFORE 2020-03-15 (start 2019-12-01 -> arb-34 = 2020-03-01)
  // COVID order does not extend the condonable proviso when prescribed period expired pre-COVID
  const preCovidExpired: FilingInput = { path: 'arbitration', kind: 's34', startDate: '2019-12-01' };
  assert.equal(byId(preCovidExpired, 'arb-34').lastDate, '2020-03-01');
  assert.equal(byId(preCovidExpired, 'arb-34-extra').lastDate, '2020-03-31');
});

// ── 2. Certified Copy Exclusion & COVID Double-Counting ──────────────────────

test('certified copy exclusion uses readyDate instead of receivedDate when readyDate is provided', () => {
  // Judgment 2025-01-10, 30-day appeal (base end 2025-02-09).
  // Applied 2025-01-15, ready 2025-01-20 (6 days), collected late on 2025-01-28.
  // Only 6 days (Jan 15..20) are "time requisite": 2025-02-09 + 6 = 2025-02-15 (Saturday).
  const { calculation } = calculateLastDate('2025-01-10', 30, {
    appliedDate: '2025-01-15',
    readyDate: '2025-01-20',
    receivedDate: '2025-01-28',
  });
  assert.equal(calculation.excludedDays, 6);
  assert.equal(format(calculation.lastDate, 'yyyy-MM-dd'), '2025-02-15');

  // Also works when readyDate is provided without receivedDate
  const onlyReady = calculateLastDate('2025-01-10', 30, {
    appliedDate: '2025-01-15',
    readyDate: '2025-01-20',
  });
  assert.equal(onlyReady.calculation.excludedDays, 6);
  assert.equal(format(onlyReady.calculation.lastDate, 'yyyy-MM-dd'), '2025-02-15');
});

test('validateDates rejects readyDate > receivedDate, future readyDate, and invalid ISO dates', () => {
  assert.equal(
    validateDates('2025-01-10', {
      appliedDate: '2025-01-12',
      readyDate: '2025-01-25',
      receivedDate: '2025-01-20',
    }).isValid,
    false
  );
  assert.equal(
    validateDates('2025-01-10', {
      appliedDate: '2025-01-12',
      readyDate: '2999-01-01',
    }).isValid,
    false
  );
  assert.equal(validateDates('not-a-date').isValid, false);
  assert.equal(validateDates('2025-02-30').isValid, false);
  assert.equal(
    validateDates('2025-01-10', { appliedDate: '2025-13-01', receivedDate: '2025-01-20' }).isValid,
    false
  );
});

test('no double-exclusion when appliedDate === judgmentDate', () => {
  // Judgment 2025-01-10 -> Sec 12(1) already excludes 2025-01-10 (computationStartDate = 2025-01-11).
  // Copy applied on judgment day 2025-01-10, ready 2025-01-15 -> only Jan 11..15 (5 days) excluded, NOT 6!
  // Clock runs from Jan 16 for 30 days -> expires 2025-02-14 (Friday).
  const { calculation } = calculateLastDate('2025-01-10', 30, {
    appliedDate: '2025-01-10',
    readyDate: '2025-01-15',
  });
  assert.equal(calculation.excludedDays, 5);
  assert.equal(format(calculation.lastDate, 'yyyy-MM-dd'), '2025-02-14');

  // Copy applied AND ready on judgment day itself -> 0 extra days excluded
  const sameDay = calculateLastDate('2025-01-10', 30, {
    appliedDate: '2025-01-10',
    readyDate: '2025-01-10',
  });
  assert.equal(sameDay.calculation.excludedDays, 0);
  assert.equal(format(sameDay.calculation.lastDate, 'yyyy-MM-dd'), '2025-02-10'); // 2025-02-09 Sunday -> Monday 10 Feb
});

test('certified copy application made AFTER prescribed period expired does NOT resurrect limitation', () => {
  // Judgment 2025-01-10, 30-day appeal expires 2025-02-09. Copy applied 2025-02-12 (after expiry).
  const result = calculateLimitation({
    caseType: 'civil',
    courtLevel: 'civil_judge_junior',
    judgmentType: 'final',
    judgmentDate: '2025-01-10',
    certifiedCopy: { appliedDate: '2025-02-12', readyDate: '2025-02-20' },
  });
  const appeal = result.options.find((o) => o.action === 'appeal');
  assert.equal(appeal?.excludedDays, 0);
  assert.equal(appeal?.lastDate, '2025-02-10'); // 2025-02-09 Sunday -> Monday 10 Feb
  assert.match(appeal?.excludedPeriodDescription ?? '', /already expired/);
  assert.match(appeal?.excludedPeriodDescription ?? '', /cannot revive/);

  // Accounting for COVID pause: judgment 2020-03-01 (30-day appeal extended by COVID to 2022-05-29).
  // Copy applied 2022-05-20, in time, and ready 2022-05-25. The real balance (30 days from 1 March 2022 + 6 days) ends
  // before 29 May 2022, so the 90-day minimum applies. Copy days are not stacked on that minimum (safer reading).
  const covidTimelyCopy = calculateLastDate('2020-03-01', 30, {
    appliedDate: '2022-05-20',
    readyDate: '2022-05-25',
  });
  assert.equal(covidTimelyCopy.calculation.excludedDays, 6);
  assert.equal(format(covidTimelyCopy.calculation.lastDate, 'yyyy-MM-dd'), '2022-05-30'); // 29 May Sunday -> 30 May Monday

  // Copy applied 2022-06-05 (AFTER COVID-extended expiry 2022-05-29) -> 0 days excluded
  const covidLateCopy = calculateLastDate('2020-03-01', 30, {
    appliedDate: '2022-06-05',
    readyDate: '2022-06-15',
  });
  assert.equal(covidLateCopy.calculation.excludedDays, 0);
  assert.equal(format(covidLateCopy.calculation.lastDate, 'yyyy-MM-dd'), '2022-05-30'); // 29 May Sunday -> 30 May Monday
});

test('no COVID double-counting on certified copy days or Section 14 wrongCourtDays', () => {
  // 1. Copy days wholly inside COVID window (2021-06-05..2021-06-14) -> 0 extra days
  const insideCovid = calculateLimitation({
    caseType: 'civil',
    courtLevel: 'district_court',
    judgmentType: 'final',
    judgmentDate: '2021-06-01',
    certifiedCopy: { appliedDate: '2021-06-05', readyDate: '2021-06-14' },
  });
  const appeal = insideCovid.options.find((o) => o.action === 'appeal');
  assert.equal(appeal?.excludedDays, 0);
  assert.equal(appeal?.lastDate, '2022-05-30'); // 2022-05-29 Sunday -> 30 May Monday

  // 2. Copy days straddling 2022-02-28 (2022-02-25..2022-03-10): only 10 days (Mar 1..10) outside COVID count
  const straddling = calculateCopyExclusionDays(
    { appliedDate: '2022-02-25', readyDate: '2022-03-10' },
    { excludeCovidWindow: true }
  );
  assert.equal(straddling.covidOverlapDays, 4);
  assert.equal(straddling.excludedDays, 10);

  // 3. Suit wrongCourtFrom..wrongCourtTo wholly inside COVID -> 0 extra days on top of COVID pause
  const suitInside = calculateFiling({
    path: 'suit',
    articleId: 'money_lent',
    startDate: '2021-06-01',
    wrongCourtFrom: '2021-07-01',
    wrongCourtTo: '2021-09-30',
  }).deadlines[0];
  assert.equal(suitInside.lastDate, '2025-02-28');

  // 4. Consumer & Arbitration wrongCourt straddling COVID end (2022-02-01..2022-03-10 -> only 10 days post-COVID)
  const consumerStraddle = calculateFiling({
    path: 'consumer',
    causeDate: '2021-06-01',
    wrongCourtFrom: '2022-02-01',
    wrongCourtTo: '2022-03-10',
  }).deadlines[0];
  assert.equal(consumerStraddle.lastDate, '2024-03-10'); // 2 years from 1 March 2022 ends 29 February 2024 (SC order of 10 January 2022, para 5(I)), + 10 days

  const arbStraddle = byId(
    {
      path: 'arbitration',
      kind: 's34',
      startDate: '2021-06-01',
      wrongCourtFrom: '2022-02-01',
      wrongCourtTo: '2022-03-10',
    },
    'arb-34'
  );
  assert.equal(arbStraddle.lastDate, '2022-06-07'); // real balance 2022-05-28 + 10 days, later than the 90-day minimum
});

// ── 3. NI Act Sec. 138 / 142(1)(b) Cheque Bounce Offsets ─────────────────────

test('cheque bounce Econ Antri & Rameshchandra Ambalal Joshi benchmark (notice received 29 Sept -> complaint 15 Nov)', () => {
  const input: FilingInput = {
    path: 'cheque',
    chequeDate: '2025-09-01',
    returnMemoDate: '2025-09-15',
    noticeReceivedDate: '2025-09-29',
  };
  // Cheque dated 1 Sept 2025 -> valid 3 months excluding 1 Sept -> 1 Dec 2025
  assert.equal(byId(input, 'cheque-presentation').lastDate, '2025-12-01');
  // 15 days from 29 Sept -> expires 14 Oct 2025
  assert.equal(byId(input, 'cheque-payment').lastDate, '2025-10-14');
  // Cause of action arises Day 16 = 15 Oct 2025; excluding 15 Oct, 1 calendar month ends 15 Nov 2025
  const complaint = byId(input, 'cheque-complaint');
  assert.equal(complaint.startDate, '2025-10-15');
  assert.equal(complaint.lastDate, '2025-11-15');
});

// ── 4. Consumer Engine ───────────────────────────────────────────────────────

test('consumer engine: ex parte set-aside only for National Commission (s.61); s.51(1)/(2) & s.67 original-jurisdiction notes', () => {
  const district = calculateFiling({ path: 'consumer', causeDate: '2024-04-15', orderDate: '2025-06-01', orderKind: 'district' });
  const state = calculateFiling({ path: 'consumer', causeDate: '2024-04-15', orderDate: '2025-06-01', orderKind: 'state' });
  const national = calculateFiling({ path: 'consumer', causeDate: '2024-04-15', orderDate: '2025-06-01', orderKind: 'national' });

  assert.equal(district.deadlines.some((d) => d.id === 'consumer-setaside'), false);
  assert.equal(state.deadlines.some((d) => d.id === 'consumer-setaside'), false);
  assert.equal(national.deadlines.some((d) => d.id === 'consumer-setaside'), true);

  const setAside = national.deadlines.find((d) => d.id === 'consumer-setaside')!;
  assert.match(setAside.basis, /Section 61/);
  assert.equal(setAside.lastDate, '2025-07-01');

  const stateAppeal = state.deadlines.find((d) => d.id === 'consumer-appeal')!;
  assert.match(stateAppeal.basis, /51\(1\)/);
  assert.match(stateAppeal.basis, /51\(2\)/);
  assert.match(stateAppeal.notes.map((n) => n.text).join(' '), /substantial question of law/);
  assert.match(stateAppeal.notes.map((n) => n.text).join(' '), /from the date of the order/);

  const scAppeal = national.deadlines.find((d) => d.id === 'consumer-appeal')!;
  assert.match(scAppeal.notes.map((n) => n.text).join(' '), /original jurisdiction/);
  assert.match(scAppeal.notes.map((n) => n.text).join(' '), /Ibrat Faizan/);
});

// ── 5. Holidays, daysRemaining, Written Statement COVID & DRT, Suit Ack, Rules ─

test('only Sundays and the three national holidays move a last date; festivals only warn', () => {
  for (const h of ['2026-01-26', '2026-08-15', '2026-10-02', '2027-01-26', '2028-10-02', '2026-03-08']) {
    assert.equal(isCourtHoliday(parse(h)), true, `${h} is closed everywhere`);
  }
  // Kerala High Court's 2026 calendar sits on these days, though they are holidays elsewhere.
  for (const h of ['2026-03-04', '2026-03-26', '2026-03-31', '2026-11-24', '2026-05-27']) {
    assert.equal(isCourtHoliday(parse(h)), false, `${h} may be a working day`);
    assert.match(holidayNotice(parse(h)) ?? '', /The date is not moved/);
  }

  const appealDate = (judgmentDate: string) =>
    format(calculateLastDate(judgmentDate, 30).calculation.lastDate, 'yyyy-MM-dd');
  assert.equal(appealDate('2026-02-02'), '2026-03-04'); // Holi in some states
  assert.equal(appealDate('2026-04-27'), '2026-05-27'); // Bakrid is 28 May in Karnataka

  for (const input of [
    { path: 'consumer', causeDate: '2024-03-04' },
    { path: 'suit', articleId: 'money_lent', startDate: '2023-03-04' },
  ] satisfies FilingInput[]) {
    const result = calculateFiling(input);
    assert.equal(result.deadlines[0].lastDate, '2026-03-04');
    assert.equal(result.deadlines[0].nextWorkingDate, undefined);
    assert.match(result.notices.join(' '), /your court may be open/);
  }

  const republicDay = calculateFiling({ path: 'suit', articleId: 'money_lent', startDate: '2023-01-26' }).deadlines[0];
  assert.equal(republicDay.lastDate, '2026-01-26');
  assert.equal(republicDay.nextWorkingDate, '2026-01-27');
});

test('a wrong-court case begun after time ran out does not revive the claim (section 14)', () => {
  const late = { wrongCourtFrom: '2025-07-01', wrongCourtTo: '2026-07-01' };
  const suit = calculateFiling({ path: 'suit', articleId: 'money_lent', startDate: '2022-06-01', ...late }).deadlines[0];
  assert.equal(suit.lastDate, '2025-06-01');
  assert.equal(suit.isExpired, true);
  assert.match(suit.notes.map((n) => n.text).join(' '), /cannot bring back time that has run out/);

  const complaint = calculateFiling({ path: 'consumer', causeDate: '2023-06-01', ...late }).deadlines[0];
  assert.equal(complaint.lastDate, '2025-06-01');
  assert.equal(byId({ path: 'arbitration', kind: 's34', startDate: '2025-03-10', ...late }, 'arb-34').lastDate, '2025-06-10');
  assert.equal(byId({ path: 'arbitration', kind: 's37_high_court', startDate: '2025-03-10', ...late }, 'arb-37').lastDate, '2025-06-08');

  // An acknowledgment cannot rescue it either when only expired wrong-court days would keep the claim alive.
  const ack = calculateFiling({ path: 'suit', articleId: 'money_lent', startDate: '2022-06-01', acknowledgmentDate: '2026-01-05', ...late }).deadlines[0];
  assert.equal(ack.lastDate, '2025-06-01');
});

test('a wrong-court case begun on the last day still counts, and the start day is not left out twice', () => {
  const lastDay = calculateFiling({ path: 'suit', articleId: 'money_lent', startDate: '2022-06-01', wrongCourtFrom: '2025-06-01', wrongCourtTo: '2025-06-10' }).deadlines[0];
  assert.equal(lastDay.lastDate, '2025-06-11');
  const startDay = calculateFiling({ path: 'suit', articleId: 'money_lent', startDate: '2022-06-01', wrongCourtFrom: '2022-06-01', wrongCourtTo: '2022-06-10' }).deadlines[0];
  assert.equal(startDay.lastDate, '2025-06-10');
});

test('deadline daysRemaining uses effective nextWorkingDate when Section 4 moves a Sunday deadline to Monday', () => {
  const today = startOfDay(new Date());
  // Find the upcoming Sunday (0..6 days ahead)
  const daysUntilSunday = (7 - today.getDay()) % 7;
  const upcomingSunday = addDays(today, daysUntilSunday);

  const withSec4 = buildDeadline({
    id: 'test-sec4',
    title: 'With Section 4',
    what: 'Test',
    period: '30 days',
    startEvent: 'start',
    start: addDays(upcomingSunday, -30),
    endFrom: (s) => addDays(s, 30),
    basis: 'Test',
    sectionFour: true,
  });
  assert.ok(withSec4.nextWorkingDate, 'Sunday has nextWorkingDate');
  const expectedDays = differenceInDays(parse(withSec4.nextWorkingDate!), today);
  assert.equal(withSec4.daysRemaining, expectedDays);
  assert.ok(withSec4.daysRemaining >= daysUntilSunday + 1, 'on Sunday itself daysRemaining is at least 1');

  const withoutSec4 = buildDeadline({
    id: 'test-no-sec4',
    title: 'Without Section 4',
    what: 'Test',
    period: '30 days',
    startEvent: 'start',
    start: addDays(upcomingSunday, -30),
    endFrom: (s) => addDays(s, 30),
    basis: 'Test',
    sectionFour: false,
  });
  assert.equal(withoutSec4.nextWorkingDate, undefined);
  assert.equal(withoutSec4.daysRemaining, daysUntilSunday);
});

test('written statement applies COVID pause (Prakash Corporates) and DRT 30 + 15 day outer cap', () => {
  // Summons served inside COVID on 2021-06-01 -> runs from 1 March 2022 (endFrom(2022-02-28))
  // Commercial 120 days: ordinaryEnd = 2021-09-29 (inside window) -> balanceEnd = 2022-06-28 (> 2022-05-29)
  const commCovid = calculateFiling({ path: 'written', kind: 'commercial', serviceDate: '2021-06-01' });
  assert.equal(commCovid.deadlines[0].lastDate, '2022-05-29'); // 30 days ended inside window -> 90-day floor 2022-05-29
  assert.equal(commCovid.deadlines[1].lastDate, '2022-06-28'); // 120 days from 1 Mar 2022 = 2022-06-28
  assert.ok(commCovid.deadlines[1].covidNote);

  const drt = calculateFiling({ path: 'written', kind: 'drt', serviceDate: '2026-01-05' });
  assert.equal(drt.deadlines.length, 2);
  assert.equal(drt.deadlines[0].id, 'ws-30');
  assert.equal(drt.deadlines[0].lastDate, '2026-02-04');
  assert.equal(drt.deadlines[1].id, 'ws-drt-max');
  assert.equal(drt.deadlines[1].lastDate, '2026-02-19');
  assert.match(drt.deadlines[1].basis, /Proviso to section 19\(5\)\(i\)/);
});

test('suit acknowledgment validates against COVID-extended expiry and preserves post-acknowledgment wrongCourtDays', () => {
  // 1. Loan on 2018-06-01 -> raw ordinaryEnd = 2021-06-01 (inside COVID), COVID-extended expiry = 2022-05-29.
  // Acknowledgment on 2022-04-15 (before 2022-05-29) is valid and starts fresh 3 years -> 2025-04-15!
  const covidAck = calculateFiling({
    path: 'suit',
    articleId: 'money_lent',
    startDate: '2018-06-01',
    acknowledgmentDate: '2022-04-15',
  }).deadlines[0];
  assert.equal(covidAck.startDate, '2022-04-15');
  assert.equal(covidAck.lastDate, '2025-04-15');

  // 2. Post-acknowledgment wrong-court days are preserved under Section 14
  // Loan 2022-04-01, ack 2023-06-01 -> fresh 3y = 2026-06-01; wrong court 2024-01-01..2024-03-31 (91 days in leap year 2024)
  // 2026-06-01 + 91 days = 2026-08-31
  const postAckWc = calculateFiling({
    path: 'suit',
    articleId: 'money_lent',
    startDate: '2022-04-01',
    acknowledgmentDate: '2023-06-01',
    wrongCourtFrom: '2024-01-01',
    wrongCourtTo: '2024-03-31',
  }).deadlines[0];
  assert.equal(postAckWc.lastDate, '2026-08-31');

  // 3. Pre-acknowledgment wrong-court days are NOT stacked onto the fresh period after acknowledgment
  const preAckWc = calculateFiling({
    path: 'suit',
    articleId: 'money_lent',
    startDate: '2022-04-01',
    wrongCourtFrom: '2022-06-01',
    wrongCourtTo: '2022-08-31',
    acknowledgmentDate: '2023-06-01',
  }).deadlines[0];
  assert.equal(preAckWc.lastDate, '2026-06-01');
});

test('filing-engine rejects wrongCourtFrom earlier than startDate / causeDate', () => {
  assert.throws(
    () =>
      calculateFiling({
        path: 'suit',
        articleId: 'money_lent',
        startDate: '2023-06-01',
        wrongCourtFrom: '2023-05-01',
        wrongCourtTo: '2023-07-01',
      }),
    /wrong-court/
  );
  assert.throws(
    () =>
      calculateFiling({
        path: 'consumer',
        causeDate: '2024-06-01',
        wrongCourtFrom: '2024-05-01',
        wrongCourtTo: '2024-07-01',
      }),
    /wrong-court/
  );
  assert.throws(
    () =>
      calculateFiling({
        path: 'arbitration',
        kind: 's34',
        startDate: '2025-03-10',
        wrongCourtFrom: '2025-02-01',
        wrongCourtTo: '2025-04-01',
      }),
    /wrong-court/
  );
});

test('criminal revision, criminal HC->SC appeal, and Section 115 revision rules carry updated statutory scope', () => {
  for (const id of ['criminal_jmfc_revision_sessions', 'criminal_cjm_revision_sessions', 'criminal_sessions_revision_hc']) {
    const r = LIMITATION_RULES.find((x) => x.id === id)!;
    assert.match(r.lawReference, /Article 131, Limitation Act, 1963/);
    assert.match(r.additionalNotes ?? '', /438\(2\)/);
    assert.match(r.additionalNotes ?? '', /interlocutory/);
  }

  const crimScAppeal = LIMITATION_RULES.find((x) => x.id === 'criminal_hc_appeal_sc')!;
  assert.equal(crimScAppeal.startsFromCertificate, true);
  assert.match(crimScAppeal.lawReference, /Order XX Rule 1/);
  // SC Rules 2013, Order XX rule 1: an appeal without a certificate counts from the judgment, so it is its own rule.
  const ofRight = LIMITATION_RULES.find((x) => x.id === 'criminal_hc_appeal_sc_of_right')!;
  assert.equal(ofRight.startsFromCertificate, undefined);
  assert.match(ofRight.lawReference, /Section 420, BNSS 2023/);
  assert.match(ofRight.additionalNotes ?? '', /imprisonment for life/);
  assert.match(ofRight.additionalNotes ?? '', /10 years/);

  // Without certificateDate, criminal_hc_appeal_sc awaits certificate/start date
  const pending = calculateLimitation({
    caseType: 'criminal',
    courtLevel: 'high_court',
    judgmentType: 'final',
    judgmentDate: '2025-06-01',
  }).options.find((o) => o.action === 'appeal');
  assert.equal(pending?.lastDate, null);
  assert.ok(pending?.awaitingStart);

  // With certificateDate, computes 60 days from it
  const granted = calculateLimitation({
    caseType: 'criminal',
    courtLevel: 'high_court',
    judgmentType: 'final',
    judgmentDate: '2025-06-01',
    certificateDate: '2025-07-01',
  }).options.find((o) => o.action === 'appeal');
  assert.equal(granted?.lastDate, '2025-08-30');
});
