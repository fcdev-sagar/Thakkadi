import assert from 'node:assert/strict';
import test from 'node:test';
import sitemap from '../../src/app/sitemap';
import { VERIFICATION } from '../../src/data/verification';
import { computeFee, getFiling, scaleFeePaise } from '../../src/lib/court-fees/engine';
import { ALL_STATES, getPublishedState, getPublishedStates } from '../../src/lib/court-fees/states';
import type { Scale, StateCourtFees } from '../../src/lib/court-fees/types';
import { PUNJAB_OLD_SCALE, HARYANA_SCALE } from '../../src/lib/court-fees/states/scales';

const PUBLISHED = ['delhi', 'chandigarh', 'andhra-pradesh', 'telangana', 'tamil-nadu'];

test('only the five agreed states are published; Kerala and Haryana are held back', () => {
  assert.deepEqual(getPublishedStates().map((s) => s.slug), PUBLISHED);
  assert.equal(getPublishedState('kerala'), undefined);
  assert.equal(getPublishedState('haryana'), undefined);
  assert.equal(getPublishedState('punjab'), undefined);
  assert.equal(getPublishedState('maharashtra'), undefined);
  assert.equal(ALL_STATES.find((s) => s.slug === 'kerala')?.published, false);
  assert.equal(ALL_STATES.find((s) => s.slug === 'haryana')?.published, false);
  assert.equal(ALL_STATES.some((s) => ['punjab', 'maharashtra'].includes(s.slug)), false);
});

test('the sitemap lists the hub and published states with the date of their last check, and nothing else', () => {
  const entries = sitemap();
  const urls = entries.map((e) => e.url);
  assert.ok(urls.includes('https://thakkadi.in/court-fees'));
  for (const slug of PUBLISHED) {
    const state = getPublishedState(slug)!;
    const entry = entries.find((e) => e.url === `https://thakkadi.in/court-fees/${slug}`);
    assert.equal(entry?.lastModified, VERIFICATION[state.verificationId as keyof typeof VERIFICATION].checkedOn, slug);
  }
  for (const slug of ['kerala', 'haryana', 'punjab', 'maharashtra']) {
    assert.equal(urls.some((u) => u.includes(`/court-fees/${slug}`)), false, slug);
  }
  assert.equal(new Set(urls).size, urls.length);
});

function bandsAreContinuous(scale: Scale, skip: readonly number[]): void {
  scale.bands.forEach((band, i) => {
    if (i === 0 || skip.includes(i)) return;
    const prev = scale.bands[i - 1];
    assert.ok(prev.upTo !== null, 'only the last band is open ended');
    assert.equal(scaleFeePaise(scale, prev.upTo), Math.round(band.base * 100), `band ${i} starts where band ${i - 1} ends`);
  });
}

test('each scale joins up band to band, apart from the documented exceptions', () => {
  // Old Punjab table: the band at Rs 500 to 1,000 is charged on the whole value, so it steps up.
  bandsAreContinuous(PUNJAB_OLD_SCALE, [2]);
  // Haryana: the row at Rs 30 lakh starts at 1,38,000 although the row before it ends at 1,38,800.
  // The next row (1,76,300) only adds up from 1,38,800, so it breaks too. Both are printed that way.
  bandsAreContinuous(HARYANA_SCALE, [10, 11]);
  for (const state of ALL_STATES) {
    if (state.scales.main === PUNJAB_OLD_SCALE || state.scales.main === HARYANA_SCALE) continue;
    bandsAreContinuous(state.scales.main, []);
  }
});

function allText(state: StateCourtFees): string[] {
  return [
    state.firstLine,
    state.law.summary,
    state.rounding.text,
    ...state.traps.flatMap((t) => [t.title, t.text]),
    ...state.notConfirmed,
    ...state.refunds.flatMap((r) => [r.event, r.text, r.provenance.note ?? '']),
    ...state.filings.flatMap((f) => [f.label, f.hint ?? '', f.provenance.note ?? '']),
    ...state.examples.map((e) => e.basis),
    state.related?.text ?? '',
  ];
}

test('every filing and refund names its section, in-force date, source and confidence', () => {
  for (const state of ALL_STATES) {
    const ids = new Set<string>();
    for (const filing of state.filings) {
      assert.equal(ids.has(filing.id), false, `${state.slug}: duplicate id ${filing.id}`);
      ids.add(filing.id);
      for (const p of [filing.provenance]) {
        assert.ok(p.ref.length > 3, `${state.slug}/${filing.id} ref`);
        assert.ok(p.inForce.length > 3, `${state.slug}/${filing.id} inForce`);
        assert.match(p.sourceUrl, /^https:\/\//, `${state.slug}/${filing.id} url`);
        assert.ok(['official', 'secondary'].includes(p.confidence));
      }
    }
    for (const rule of state.refunds) {
      assert.match(rule.provenance.sourceUrl, /^https:\/\//);
      assert.ok(rule.provenance.inForce.length > 3);
    }
    assert.match(state.mainScaleProvenance.sourceUrl, /^https:\/\//);
  }
});

test('anything read only from a private copy is labelled as not confirmed', () => {
  for (const state of ALL_STATES) {
    for (const filing of state.filings.filter((f) => f.provenance.confidence === 'secondary')) {
      assert.match(filing.provenance.note ?? '', /Not yet confirmed from official text/, `${state.slug}/${filing.id}`);
    }
  }
});

test('every worked example computes, and every filing computes with a sample input', () => {
  for (const state of ALL_STATES) {
    for (const example of state.examples) {
      const outcome = computeFee(state, getFiling(state, example.filingId), { value: example.value, option: example.option });
      assert.equal(outcome.ok, true, `${state.slug}/${example.filingId}`);
    }
    for (const filing of state.filings) {
      const spec = filing.fee;
      const inputs = spec.kind === 'choice' ? { option: spec.options[0].id } : { value: 5_00_000 };
      assert.equal(computeFee(state, filing, inputs).ok, true, `${state.slug}/${filing.id}`);
    }
  }
});

test('bad input is refused, not charged', () => {
  const state = getPublishedState('delhi')!;
  const plaint = getFiling(state, 'plaint');
  for (const value of [0, -5, NaN, Infinity, 1e15]) {
    assert.equal(computeFee(state, plaint, { value }).ok, false, String(value));
  }
  assert.equal(computeFee(state, getFiling(state, 'application'), {}).ok, false);
});

test('page titles are under 60 characters with the site name, and descriptions under 155', () => {
  for (const state of ALL_STATES) {
    assert.ok(`${state.metaTitle} | Thakkadi`.length < 60, `${state.slug} title ${state.metaTitle.length}`);
    assert.ok(state.metaDescription.length < 155, `${state.slug} description ${state.metaDescription.length}`);
    assert.match(state.metaTitle, new RegExp(`${state.name} court fee calculator`, 'i'));
  }
});

test('writing rules: no em dashes, and sentences stay under 20 words', () => {
  for (const state of ALL_STATES) {
    for (const text of allText(state)) {
      assert.equal(text.includes('—'), false, `${state.slug}: em dash in "${text}"`);
      const sentences = text.split(/(?<=[.!?])\s+/).filter(Boolean);
      for (const sentence of sentences) {
        const words = sentence.trim().split(/\s+/).length;
        assert.ok(words < 20, `${state.slug}: ${words} words: ${sentence}`);
      }
    }
  }
});

test('every state has a verification record dated 10 December 2026 with sources', () => {
  for (const state of ALL_STATES) {
    const record = VERIFICATION[state.verificationId as keyof typeof VERIFICATION];
    assert.ok(record, state.verificationId);
    assert.equal(record.checkedOn, '2026-12-10');
    assert.ok(record.sources.length > 0);
    for (const source of record.sources) assert.match(source.url, /^https:\/\//);
  }
});
