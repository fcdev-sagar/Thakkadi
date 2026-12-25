import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LIMITATION_RULES } from '../../src/data/limitation-rules';
import { calculateLimitation, getResultsSummary } from '../../src/lib/limitation/limitation-engine';

// Source: Limitation Act 1963, Supreme Court Rules 2013, BNSS 2023 and the
// Karnataka Court Fees report in research/thakkadi-seo/verify, checked 2026-12-10.
const rule = (id: string) => {
  const found = LIMITATION_RULES.find((r) => r.id === id);
  assert.ok(found, `rule ${id} exists`);
  return found;
};
const run = (caseType: 'civil' | 'criminal' | 'writ', courtLevel: 'high_court' | 'supreme_court' | 'district_court', judgmentDate = '2024-03-04') =>
  calculateLimitation({ caseType, courtLevel, judgmentType: 'final', judgmentDate });

const executionIds = ['civil_cjjd_execution', 'civil_ccc_execution', 'civil_cjsd_execution', 'civil_dc_execution', 'civil_hc_execution', 'civil_family_execution', 'civil_commercial_execution'];
for (const id of executionIds) {
  test(`${id}: Art 136 runs twelve calendar years and notes Art 135 and perpetual injunction proviso`, () => {
    assert.equal(rule(id).limitationYears, 12);
    assert.match(rule(id).additionalNotes ?? '', /Article 135/);
    assert.match(rule(id).additionalNotes ?? '', /mandatory injunction/);
    assert.match(rule(id).additionalNotes ?? '', /perpetual injunction/);
    assert.match(rule(id).additionalNotes ?? '', /Proviso to Article 136/);
  });
}

test('execution last date is the same calendar date twelve years on, not 4,380 days', () => {
  const option = run('civil', 'district_court', '2023-01-08').options.find((o) => o.action === 'execution');
  assert.equal(option?.lastDate, '2035-01-08');
  assert.equal(option?.limitationPeriod, '12 years');
});

for (const id of ['civil_sc_curative', 'criminal_sc_curative', 'writ_sc_curative']) {
  test(`${id}: no fixed period, no deadline date`, () => {
    assert.equal(rule(id).limitationDays, null);
    assert.match(rule(id).noFixedPeriod ?? '', /Order XLVIII r\.3/);
  });
}

test('curative option shows the no-time-limit text and no date', () => {
  const result = run('civil', 'supreme_court');
  const curative = result.options.find((o) => o.action === 'curative');
  assert.equal(curative?.lastDate, null);
  assert.equal(curative?.daysRemaining, null);
  assert.equal(curative?.isExpired, false);
  assert.equal(
    curative?.noFixedPeriod,
    'No fixed time limit: file within reasonable time from the review petition order (SC Rules 2013, Order XLVIII r.3)'
  );
});

test('a curative petition is never the most urgent option or counted as urgent', () => {
  const summary = getResultsSummary(run('civil', 'supreme_court'));
  assert.notEqual(summary.mostUrgent?.action, 'curative');
  assert.ok(summary.activeOptions >= 1);
});

test('criminal High Court review rule is removed (BNSS s.403)', () => {
  assert.equal(LIMITATION_RULES.some((r) => r.id === 'criminal_hc_review'), false);
  assert.equal(run('criminal', 'high_court').options.some((o) => o.action === 'review'), false);
});

for (const id of ['civil_hc_appeal_sc', 'writ_hc_appeal_sc']) {
  test(`${id}: 60 days counted from the certificate`, () => {
    assert.equal(rule(id).limitationDays, 60);
    assert.match(rule(id).countedFrom ?? '', /certificate/);
    assert.match(rule(id).lawReference, /Order XIX Rule 2/);
  });
}

test('certificate appeal result says the count starts from the certificate date', () => {
  const option = run('civil', 'high_court').options.find((o) => o.action === 'appeal');
  assert.match(option?.countedFrom ?? '', /certificate/);
});

test('criminal_hc_slp: 90 days, 60 in a death sentence case or after certificate refused', () => {
  assert.equal(rule('criminal_hc_slp').limitationDays, 90);
  assert.match(rule('criminal_hc_slp').additionalNotes ?? '', /death/);
  assert.match(rule('criminal_hc_slp').additionalNotes ?? '', /60 days/);
  assert.match(rule('criminal_hc_slp').lawReference, /Order XXII Rule 1\(1\)/);
  assert.match(rule('criminal_hc_slp').additionalNotes ?? '', /Order XXII Rule 1\(1\), Supreme Court Rules, 2013/);
});

test('civil_hc_slp cites Order XXI Rule 1', () => {
  assert.match(rule('civil_hc_slp').lawReference, /Order XXI Rule 1/);
  assert.doesNotMatch(rule('civil_hc_slp').lawReference, /XIII/);
});

for (const id of ['civil_sc_review', 'criminal_sc_review', 'writ_sc_review']) {
  test(`${id} cites Order XLVII Rule 2`, () => {
    assert.match(rule(id).lawReference, /Order XLVII Rule 2/);
  });
}

for (const id of ['criminal_jmfc_appeal_sessions', 'criminal_cjm_appeal_sessions']) {
  test(`${id} cites Article 115(b)(ii)`, () => {
    assert.match(rule(id).lawReference, /Article 115\(b\)\(ii\)/);
  });
}
test('criminal_sessions_appeal_hc cites Article 115(b)(i)', () => {
  assert.match(rule('criminal_sessions_appeal_hc').lawReference, /Article 115\(b\)\(i\)/);
});
for (const id of ['criminal_jmfc_revision_sessions', 'criminal_cjm_revision_sessions']) {
  test(`${id} cites BNSS s.440 for the Sessions Judge`, () => {
    assert.match(rule(id).lawReference, /440/);
    assert.doesNotMatch(rule(id).lawReference, /442/);
  });
}

test('civil_cjjd_appeal_dc: the Karnataka route comes from section 20 of the Civil Courts Act, not the 2024 amendment', () => {
  assert.match(rule('civil_cjjd_appeal_dc').stateNote ?? '', /Senior Civil Judge.*section 20, Karnataka Civil Courts Act, 1964/);
  assert.doesNotMatch(rule('civil_cjjd_appeal_dc').stateNote ?? '', /33 of 2024/);
});
const karnataka = ['civil_cjsd_appeal_dc', 'civil_cjsd_appeal_hc'];
for (const id of karnataka) {
  test(`${id}: keeps the national period and carries a Karnataka note`, () => {
    assert.match(rule(id).stateNote ?? '', /Karnataka Act 33 of 2024/);
    assert.match(rule(id).stateNote ?? '', /19 June 2024/);
  });
}
test('Karnataka note names its source plainly and has no nested brackets', () => {
  for (const id of karnataka) {
    const note = rule(id).stateNote ?? '';
    assert.match(note, /Source: the Karnataka Bill and press reports of the Act\./);
    assert.doesNotMatch(note, /\([^()]*\([^()]*\)/, id);
    assert.doesNotMatch(note, /Gazette/);
  }
});
test('civil_cjjd_revision_hc routes Section 115 revision to High Court with 1999 proviso and UP/Uttarakhand note', () => {
  assert.equal(LIMITATION_RULES.some((r) => r.id === 'civil_cjjd_revision_dc'), false);
  const rev = rule('civil_cjjd_revision_hc');
  assert.equal(rev.toCourt, 'high_court');
  assert.equal(rev.limitationDays, 90);
  assert.doesNotMatch(rev.stateNote ?? '', /Karnataka Act 33 of 2024/);
  assert.match(rev.stateNote ?? '', /Uttar Pradesh, Uttarakhand, West Bengal and Odisha/);
  assert.match(rev.additionalNotes ?? '', /1999 proviso to section 115\(1\)/i);
  assert.match(rev.additionalNotes ?? '', /finally disposed of the suit/);
});
test('civil_cjsd_appeal_dc no longer claims a Rs 3 lakh threshold', () => {
  assert.doesNotMatch(rule('civil_cjsd_appeal_dc').additionalNotes ?? '', /3 lakh/);
});
test('national periods stay as before', () => {
  assert.equal(rule('civil_cjsd_appeal_hc').limitationDays, 90);
  assert.equal(rule('civil_cjsd_appeal_dc').limitationDays, 30);
  assert.equal(rule('civil_cjjd_appeal_dc').limitationDays, 30);
  assert.equal(rule('civil_cjjd_revision_hc').limitationDays, 90);
});

test('every changed rule has a bumped version', () => {
  const bumped: Record<string, string> = {
    civil_cjjd_appeal_dc: '1.3.0', civil_cjjd_revision_hc: '1.4.0', civil_cjsd_appeal_dc: '1.3.0', civil_cjsd_appeal_hc: '1.3.0',
    civil_ccc_revision_hc: '1.1.0', civil_cjsd_revision_hc: '1.2.0', civil_dc_revision_hc: '1.1.0',
    civil_cjjd_execution: '1.3.0', civil_ccc_execution: '1.1.0', civil_cjsd_execution: '1.3.0', civil_dc_execution: '1.2.0', civil_hc_execution: '1.2.0',
    civil_family_execution: '1.3.0', civil_commercial_execution: '1.3.0',
    civil_hc_appeal_sc: '1.2.0', writ_hc_appeal_sc: '1.2.0', criminal_hc_appeal_sc: '1.3.0',
    civil_hc_slp: '1.1.0', criminal_hc_slp: '1.2.0',
    civil_sc_review: '1.1.0', criminal_sc_review: '1.1.0', writ_sc_review: '1.1.0',
    civil_sc_curative: '1.1.0', criminal_sc_curative: '1.1.0', writ_sc_curative: '1.1.0',
    criminal_jmfc_appeal_sessions: '1.2.0', criminal_cjm_appeal_sessions: '1.2.0', criminal_sessions_appeal_hc: '1.2.0',
    criminal_jmfc_revision_sessions: '1.3.0', criminal_cjm_revision_sessions: '1.3.0', criminal_sessions_revision_hc: '1.2.0',
    civil_consumer_district_appeal_state: '1.2.0',
  };
  for (const [id, version] of Object.entries(bumped)) assert.equal(rule(id).version, version, id);
});

test('every Supreme Court Rules reference resolves to the right order page section', async () => {
  const { parseLawReference } = await import('../../src/lib/legal-reference/parser');
  const { SC_RULES_SECTIONS } = await import('../../src/data/laws/sc-rules-2013');
  const ids = new Set(SC_RULES_SECTIONS.map((s) => s.id));
  const expected: Record<string, string> = { XIX: 'order-xix', XX: 'order-xx', XXI: 'order-xxi', XXII: 'order-xxii', XLVII: 'order-xlvii', XLVIII: 'order-xlviii' };
  let checked = 0;
  for (const r of LIMITATION_RULES) {
    const m = /Supreme Court Rules, 2013, Order (X[LVIX]+) Rule/.exec(r.lawReference);
    if (!m) continue;
    const got = parseLawReference(r.lawReference).map((p) => p.sectionId);
    assert.ok(got.includes(`sc-rules-2013/${expected[m[1]]}`), `${r.id}: ${r.lawReference} -> ${got.join(',')}`);
    for (const id of got.filter((g) => g.startsWith('sc-rules-2013/'))) assert.ok(ids.has(id), `${id} exists`);
    assert.ok(!got.includes('cpc-1908/order-xlvii'), `${r.id} does not link to the CPC order`);
    checked += 1;
  }
  assert.ok(checked >= 8);
  assert.deepEqual([...ids].sort(), ['sc-rules-2013/order-xix', 'sc-rules-2013/order-xlvii', 'sc-rules-2013/order-xlviii', 'sc-rules-2013/order-xx', 'sc-rules-2013/order-xxi', 'sc-rules-2013/order-xxii']);
});

// ── Alternative routes and the certificate date ──────────────────────────────
const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const runSenior = (judgmentDate: string) =>
  calculateLimitation({ caseType: 'civil', courtLevel: 'civil_judge_senior', judgmentType: 'final', judgmentDate });

test('appeal from a Senior Civil Judge: District Court and High Court are alternatives, and the banner never picks one', () => {
  for (const age of [5, 45, 200]) {
    const result = runSenior(daysAgo(age));
    const appeals = result.options.filter((o) => o.action === 'appeal');
    assert.equal(appeals.length, 2);
    assert.ok(appeals.every((o) => o.alternativeGroup === 'civil_cjsd_appeal'), 'both appeals are in one group');
    const summary = getResultsSummary(result);
    assert.equal(summary.mostUrgent?.alternativeGroup, undefined, `age ${age}`);
    assert.notEqual(summary.mostUrgent?.action, 'appeal');
  }
});

test('alternatives are left out of the urgent count', () => {
  const result = runSenior(daysAgo(26));
  const dueSoon = result.options.filter((o) => !o.isExpired && o.daysRemaining !== null && o.daysRemaining <= 7);
  // The 30-day District Court appeal has 4 days left, but it is only one possible route.
  assert.ok(dueSoon.some((o) => o.alternativeGroup), 'the alternative appeal is due soon');
  assert.equal(getResultsSummary(result).urgentOptions, dueSoon.filter((o) => !o.alternativeGroup).length);
});

test('Supreme Court appeal on a certificate: without the certificate date there is no date, no banner and no urgent count', () => {
  for (const [caseType, id] of [['civil', 'civil_hc_appeal_sc'], ['writ', 'writ_hc_appeal_sc']] as const) {
    assert.equal(rule(id).startsFromCertificate, true);
    const result = calculateLimitation({ caseType, courtLevel: 'high_court', judgmentType: 'final', judgmentDate: daysAgo(58) });
    const appeal = result.options.find((o) => o.action === 'appeal' && o.forumCourt === 'supreme_court');
    assert.equal(appeal?.lastDate, null);
    assert.equal(appeal?.daysRemaining, null);
    assert.equal(appeal?.isExpired, false);
    assert.equal(appeal?.awaitingStart, 'Starts from the date the High Court grants the certificate. Add that date above to see your deadline.');
    const summary = getResultsSummary(result);
    assert.notEqual(summary.mostUrgent?.action, 'appeal');
    assert.equal(summary.expiredOptions, result.options.filter((o) => o.isExpired).length);
    assert.equal(summary.urgentOptions, result.options.filter((o) => !o.isExpired && !o.awaitingStart && o.daysRemaining !== null && o.daysRemaining <= 7).length);
  }
});

test('Supreme Court appeal on a certificate: with the certificate date, 60 days count from it, not from the judgment', () => {
  const certificateDate = daysAgo(20);
  const result = calculateLimitation({ caseType: 'civil', courtLevel: 'high_court', judgmentType: 'final', judgmentDate: daysAgo(400), certificateDate });
  const appeal = result.options.find((o) => o.action === 'appeal');
  assert.equal(appeal?.awaitingStart, undefined);
  assert.equal(appeal?.isExpired, false);
  assert.ok(appeal?.lastDate && appeal.lastDate >= daysAgo(-40) && appeal.lastDate <= daysAgo(-44), `${appeal?.lastDate}`);
});

test('a certificate dated before the judgment is rejected', () => {
  assert.throws(() => calculateLimitation({ caseType: 'civil', courtLevel: 'high_court', judgmentType: 'final', judgmentDate: daysAgo(10), certificateDate: daysAgo(20) }), /Certificate date/);
});

test('the certificate date comes back from a shared link, and old links without it still open', async () => {
  const { caseInputFromParams, paramsFromCaseInput } = await import('../../src/lib/url-params/limitation');
  const { limitationParamsSchema } = await import('../../src/lib/url-params/schemas');
  const input = { caseType: 'civil' as const, courtLevel: 'high_court' as const, judgmentType: 'final' as const, judgmentDate: '2026-10-01', certificateDate: '2026-11-20' };
  const params = Object.fromEntries(Object.entries(paramsFromCaseInput(input)).filter(([, v]) => v !== undefined));
  assert.equal(params.cd, '2026-11-20');
  const back = caseInputFromParams(limitationParamsSchema.parse(params));
  assert.equal(back?.certificateDate, '2026-11-20');
  assert.equal(back?.judgmentDate, '2026-10-01');
  const old = caseInputFromParams(limitationParamsSchema.parse({ ct: 'civil', cl: 'high_court', jt: 'final', jd: '2026-10-01' }));
  assert.equal(old?.certificateDate, undefined);
  assert.equal(caseInputFromParams(limitationParamsSchema.parse({ ct: 'civil' })), null);
});
