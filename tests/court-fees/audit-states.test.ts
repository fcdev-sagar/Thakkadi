import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import sitemap from '../../src/app/sitemap';
import { courtFeeSocial } from '../../src/app/court-fees/social';
import { FEEDBACK_CALCULATORS } from '../../src/data/feedback-options';
import { VERIFICATION } from '../../src/data/verification';
import { computeFee, computeRefund, feeSummary, getFiling } from '../../src/lib/court-fees/engine';
import {
  ALL_STATES,
  DELHI,
  HARYANA,
  KERALA,
  MAHARASHTRA,
  PUNJAB,
  RAJASTHAN,
  getPublishedStates,
} from '../../src/lib/court-fees/states';

const refundRule = (state: typeof MAHARASHTRA, id: string) => state.refunds.find((r) => r.id === id)!;

test('Maharashtra s 43(1): nothing comes back when the fee paid was Rs 25 or less', () => {
  const rule = refundRule(MAHARASHTRA, 'settlement');
  for (const [paid, refund] of [[20, 0], [25, 0], [26, 13], [1000, 500]]) {
    assert.deepEqual(computeRefund(rule, paid), { ok: true, refund }, `paid ${paid}`);
  }
});

test('Maharashtra settlement rule says a Lok Adalat settlement gets the full fee', () => {
  assert.match(refundRule(MAHARASHTRA, 'settlement').text, /Lok Adalat.*full fee.*section 21\(1\)/);
});

test('Maharashtra writ trap does not call Rs 250 the only writ fee', () => {
  const trap = MAHARASHTRA.traps.find((t) => /writ/i.test(t.title))!;
  assert.match(trap.text, /Rs\. 125/);
});

test('Punjab civil appeal warns that money and property appeals may be charged by value', () => {
  assert.match(getFiling(PUNJAB, 'civil-appeal').hint ?? '', /money or property.*by value.*Recovery suit or appeal, by value/);
});

test('Punjab refunds the full fee on a section 89 reference', () => {
  assert.deepEqual(computeRefund(refundRule(PUNJAB, 'section-16-adr'), 5350), { ok: true, refund: 5350 });
});

test('Rajasthan probate is Nil up to Rs 1,000 and 2% just above it', () => {
  const probate = getFiling(RAJASTHAN, 'probate');
  for (const [value, fee] of [[500, 0], [1000, 0], [1000.5, 21], [5000, 100]]) {
    const outcome = computeFee(RAJASTHAN, probate, { value });
    assert.ok(outcome.ok, `value ${value}`);
    assert.equal(outcome.fee, fee, `value ${value}`);
  }
  assert.match(feeSummary(RAJASTHAN, probate), /^up to Rs\. 1,000: Nil; over Rs\. 1,000 up to Rs\. 5,000: 2%/);
});

test('a whole-rate chart that starts at Re 1 reads "up to"', () => {
  assert.match(feeSummary(RAJASTHAN, getFiling(RAJASTHAN, 'succession-certificate')), /^up to Rs\. 5,000: 2%/);
});

test('Rajasthan s 7(2) land rule is shown on the listed suits only', () => {
  const listed = ['declaration-possession', 'declaration-injunction', 'injunction-title', 'possession-sra', 'possession', 'partition-share'];
  for (const filing of RAJASTHAN.filings) {
    const help = filing.fee.kind === 'scale' ? (filing.fee.input.help ?? '') : '';
    assert.equal(/25 times the rent rate.*section 7\(2\)/.test(help), listed.includes(filing.id), filing.id);
  }
});

test('Kerala help states the limits of section 7(3) and section 28', () => {
  const declaration = getFiling(KERALA, 'declaration-possession').fee;
  assert.ok(declaration.kind === 'scale');
  assert.match(declaration.input.help ?? '', /local authority/);
  for (const id of ['trust', 'trust-no-value']) {
    assert.match(getFiling(KERALA, id).hint ?? '', /between trustees/, id);
  }
});

test('Kerala section 69A links the Finance Act 2013', () => {
  assert.match(refundRule(KERALA, 'section-69a').provenance.sourceUrl, /FIN\.ACT_\.13R\.pdf$/);
});

test('Haryana trap states both Rs 800 jumps, matching the calculator', () => {
  const text = HARYANA.traps.find((t) => /slip/.test(t.title))!.text;
  for (const value of [4500000, 4500001]) {
    const outcome = computeFee(HARYANA, getFiling(HARYANA, 'plaint'), { value });
    assert.ok(outcome.ok);
    assert.ok(text.includes(Math.floor(outcome.fee).toLocaleString('en-IN')), `${value}`);
  }
});

test('Delhi section 6 possession warns about farm land', () => {
  const spec = getFiling(DELHI, 'possession-sra6').fee;
  assert.ok(spec.kind === 'scale');
  assert.match(spec.input.help ?? '', /Farm land/);
});

test('every "report it" link target exists in the feedback form', () => {
  const src = join(process.cwd(), 'src');
  const literal = readdirSync(src, { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.(tsx?|md)$/.test(file))
    .flatMap((file) => [...readFileSync(join(src, file), 'utf8').matchAll(/feedback\?calculator=([a-z][a-z-]*)|<LawCheck tool="([a-z-]+)"/g)])
    .map((match) => match[1] ?? match[2]);
  const values = new Set(FEEDBACK_CALCULATORS.map((c) => c.value));
  for (const target of [...literal, ...getPublishedStates().map((s) => s.verificationId)]) {
    assert.ok(values.has(target), target);
  }
  assert.equal(values.size, FEEDBACK_CALCULATORS.length);
});

test('the court fees hub carries the newest check date of the pages it lists', () => {
  const dates = ['court-fee', ...getPublishedStates().map((s) => s.verificationId)]
    .map((id) => VERIFICATION[id as keyof typeof VERIFICATION].checkedOn)
    .sort();
  const hub = sitemap().find((entry) => entry.url === 'https://thakkadi.in/court-fees');
  assert.equal(hub?.lastModified, dates.at(-1));
});

test('court fee pages share their own title and description', () => {
  const social = courtFeeSocial('T', 'D', '/court-fees/delhi');
  assert.equal(social.openGraph.title, 'T');
  assert.equal(social.openGraph.url, '/court-fees/delhi');
  assert.equal(social.twitter.description, 'D');
});

test('every source cited on a state page is in its verification list', () => {
  for (const state of ALL_STATES) {
    const listed = new Set(VERIFICATION[state.verificationId as keyof typeof VERIFICATION].sources.map((s) => s.url));
    const cited = [
      state.mainScaleProvenance,
      ...state.filings.map((f) => f.provenance),
      ...state.refunds.map((r) => r.provenance),
    ].map((p) => p.sourceUrl);
    for (const url of cited) {
      // Kerala cites the India Code item page; the list carries the PDF inside that item.
      if (url.endsWith('/handle/123456789/565434')) continue;
      assert.ok(listed.has(url), `${state.slug}: ${url}`);
    }
  }
});
