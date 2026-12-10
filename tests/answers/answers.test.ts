import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import sitemap from '../../src/app/sitemap';
import { VERIFICATION } from '../../src/data/verification';
import { COURT_FEE_ANSWERS } from '../../src/data/answers/court-fee-answers';
import { STAMP_DUTY_ANSWERS } from '../../src/data/answers/stamp-duty-answers';
import { buildCourtFeeAnswer, COURT_FEE_RESERVED_SLUGS } from '../../src/lib/answers/court-fee-model';
import { buildStampAnswer } from '../../src/lib/answers/stamp-duty-model';
import { formatDate, rupees, sectionNumber } from '../../src/lib/answers/format';
import { calculateCourtFee } from '../../src/lib/court-fee/fee-engine/calculator';
import { getSuitTypeById } from '../../src/lib/court-fee/constants/suit-categories';
import { calculateStampDuty } from '../../src/lib/stamp-duty/engine/calculator';
import { getInstrumentById } from '../../src/lib/stamp-duty/constants/instruments';
import { validateStampDutyInput } from '../../src/lib/stamp-duty/utils/validation';
import { inputFromParams } from '../../src/lib/stamp-duty/utils/url';
import { restoreCourtFee } from '../../src/lib/url-params/restore-court-fee';
import { courtFeeParamsSchema, stampDutyParamsSchema } from '../../src/lib/url-params/schemas';
import { buildArticleSchema, blogDateModified } from '../../src/lib/seo/article-json-ld';
import CourtFeeAnswerPage from '../../src/components/answers/CourtFeeAnswerPage';
import StampDutyAnswerPage from '../../src/components/answers/StampDutyAnswerPage';

const BASE = 'https://thakkadi.in';
const sitemapByUrl = new Map(sitemap().map((entry) => [entry.url, entry]));

/** Plain prose a person reads on the page, from the data files. */
function courtFeeProse(spec: (typeof COURT_FEE_ANSWERS)[number]): string[] {
  return [...spec.rule, spec.trap?.text ?? '', spec.limitation.text].filter(Boolean);
}

test('court fee answer pages: 12 to 15 pages, unique slugs, none clash with fixed routes', () => {
  assert.ok(COURT_FEE_ANSWERS.length >= 12 && COURT_FEE_ANSWERS.length <= 15, String(COURT_FEE_ANSWERS.length));
  const slugs = COURT_FEE_ANSWERS.map((a) => a.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const reserved of COURT_FEE_RESERVED_SLUGS) assert.ok(!slugs.includes(reserved), reserved);
});

for (const spec of COURT_FEE_ANSWERS) {
  test(`court fee answer ${spec.slug}: every figure equals the engine output`, () => {
    const model = buildCourtFeeAnswer(spec);
    assert.ok(spec.examples.length >= 3 && spec.examples.length <= 5, 'three to five examples');
    spec.examples.forEach((example, i) => {
      const direct = calculateCourtFee({ suitTypeId: example.suitTypeId, values: { ...example.values } });
      assert.equal(model.rows[i].fee, direct.fee, example.label);
    });
    const html = renderToStaticMarkup(createElement(CourtFeeAnswerPage, { model: model }));
    for (const row of model.rows) assert.ok(html.includes(rupees(row.fee)), `${spec.slug} shows ${rupees(row.fee)}`);
    assert.ok(html.includes(`the Karnataka court fee is <span class="answer-fee">${rupees(model.headline.fee)}</span>`));
  });

  test(`court fee answer ${spec.slug}: source link, checked date, section, links`, () => {
    const model = buildCourtFeeAnswer(spec);
    const html = renderToStaticMarkup(createElement(CourtFeeAnswerPage, { model: model }));
    const record = VERIFICATION['court-fee'];
    assert.ok(html.includes(formatDate(record.checkedOn)), 'checked date shown');
    assert.ok(html.includes(`dateTime="${record.checkedOn}"`));
    for (const source of record.sources) assert.ok(html.includes(`href="${source.url}"`), 'official source link');
    assert.ok(spec.sectionRef.includes(sectionNumber(model.headlineSuit.section).split('(')[0]), `${spec.sectionRef} names ${model.headlineSuit.section}`);
    assert.ok(html.includes('href="/laws/karnataka-court-fees-act-1958'), 'link to the Act in the library');
    assert.ok(model.lawLinks.length === spec.lawAnchors.length, 'every law anchor exists in the library');
    assert.ok(html.includes('href="/limitation-calculator'), 'limitation link');
    assert.ok(html.includes('href="/court-fee-calculator/chart"'));
    assert.ok(spec.related.length >= 3 && spec.related.length <= 4, 'three or four neighbours');
    for (const slug of spec.related) {
      assert.ok(COURT_FEE_ANSWERS.some((a) => a.slug === slug && a.slug !== spec.slug), `neighbour ${slug}`);
      assert.ok(html.includes(`href="/court-fee-calculator/${slug}"`));
    }
    if (spec.trap) assert.ok(spec.trap.sources.length > 0, 'a trap needs a source');
    assert.ok(!html.includes('courtByValue'));
  });

  test(`court fee answer ${spec.slug}: calculator link opens the same fee`, () => {
    const model = buildCourtFeeAnswer(spec);
    const url = new URL(model.calculatorHref, BASE);
    const parsed = courtFeeParamsSchema.parse(Object.fromEntries(url.searchParams));
    const restored = restoreCourtFee(parsed);
    assert.ok(restored, 'link restores a result');
    assert.equal(restored.result?.fee, model.headline.fee);
    assert.equal(restored.selectedSuitTypeId, model.headline.suitTypeId);
    assert.ok(getSuitTypeById(model.headline.suitTypeId));
  });

  test(`court fee answer ${spec.slug}: plain words`, () => {
    for (const text of courtFeeProse(spec)) {
      assert.ok(!text.includes('—'), `no em dash: ${text}`);
      for (const sentence of text.split(/(?<=[.?!])\s+/)) {
        assert.ok(sentence.split(/\s+/).length < 20, `sentence under 20 words: ${sentence}`);
      }
    }
  });

  test(`court fee answer ${spec.slug}: is in the sitemap with the check date`, () => {
    const entry = sitemapByUrl.get(`${BASE}/court-fee-calculator/${spec.slug}`);
    assert.ok(entry, 'in sitemap');
    assert.equal(entry.lastModified, VERIFICATION['court-fee'].checkedOn);
  });
}

test('court fee answer pages never print a figure typed by hand in their prose', () => {
  for (const spec of COURT_FEE_ANSWERS) {
    const model = buildCourtFeeAnswer(spec);
    const allowed = new Set<string>();
    for (const id of new Set(spec.examples.map((e) => e.suitTypeId))) {
      const suit = getSuitTypeById(id)!;
      for (const token of `${suit.label} ${suit.section} ${suit.valueBasis} ${spec.sectionRef} ${suit.inputFields.map((f) => `${f.label} ${f.placeholder}`).join(' ')}`.match(/\d+/g) ?? []) allowed.add(token);
    }
    for (const text of courtFeeProse(spec)) {
      // Section and article numbers are legal citations, not computed figures.
      const withoutCitations = text.replace(/\b(section|sections|Article|Articles|clause)\s+\d+[A-Za-z]*(\(\w+\))*/g, '');
      for (const token of withoutCitations.match(/\d[\d,]*/g) ?? []) {
        const isYear = /^(18|19|20)\d\d$/.test(token);
        assert.ok(isYear || allowed.has(token), `${spec.slug}: "${token}" in "${text}" is not from the engine`);
      }
    }
    assert.ok(model.rows.length > 0);
  }
});

test('chart page and the court fee answers are all in the sitemap', () => {
  const chart = sitemapByUrl.get(`${BASE}/court-fee-calculator/chart`);
  assert.equal(chart?.lastModified, VERIFICATION['court-fee'].checkedOn);
});

test('stamp duty answer pages: six pages with unique slugs', () => {
  assert.deepEqual(STAMP_DUTY_ANSWERS.map((a) => a.slug).sort(),
    ['gift-deed', 'mortgage', 'partition-deed', 'power-of-attorney', 'rent-agreement', 'sale-agreement']);
});

for (const spec of STAMP_DUTY_ANSWERS) {
  test(`stamp duty answer ${spec.slug}: every figure equals the engine output`, () => {
    const model = buildStampAnswer(spec);
    spec.examples.forEach((example, i) => {
      const direct = calculateStampDuty(example.input);
      const row = model.rows[i];
      assert.equal(row.stampDuty, direct.stampDuty);
      assert.equal(row.total, direct.totalPayable);
      if (direct.registrationFee === null) assert.equal(row.registrationFee, 'Ask the sub-registrar');
      else assert.equal(row.registrationFee, rupees(direct.registrationFee));
    });
    const html = renderToStaticMarkup(createElement(StampDutyAnswerPage, { model: model }));
    for (const row of model.rows) {
      assert.ok(html.includes(rupees(row.stampDuty)));
      assert.ok(html.includes(rupees(row.total)));
    }
    assert.ok(html.includes(`<span class="answer-fee">${rupees(model.headline.stampDuty)}</span>`));
  });

  test(`stamp duty answer ${spec.slug}: source link, checked date, links, calculator preset`, () => {
    const model = buildStampAnswer(spec);
    const html = renderToStaticMarkup(createElement(StampDutyAnswerPage, { model: model }));
    const record = VERIFICATION['stamp-duty'];
    assert.ok(html.includes(formatDate(record.checkedOn)));
    for (const source of record.sources) assert.ok(html.includes(`href="${source.url}"`));
    assert.ok(html.includes('href="/laws/karnataka-stamp-act-1957"'));
    if (spec.trap) assert.ok(spec.trap.sources.length > 0);
    for (const slug of spec.related) {
      assert.ok(STAMP_DUTY_ANSWERS.some((a) => a.slug === slug && a.slug !== spec.slug));
      assert.ok(html.includes(`href="/stamp-duty-calculator/${slug}"`));
    }
    const url = new URL(model.calculatorHref, BASE);
    const parsed = stampDutyParamsSchema.parse(Object.fromEntries(url.searchParams));
    const instrument = getInstrumentById(parsed.i!)!;
    assert.equal(instrument.category, parsed.c);
    const input = inputFromParams(parsed);
    assert.ok(validateStampDutyInput(input, instrument).success, 'link passes the calculator checks');
    assert.equal(calculateStampDuty(input).totalPayable, model.headline.total);
    assert.ok(spec.sectionRef.includes(sectionNumber(instrument.section).split('(')[0]));
  });

  test(`stamp duty answer ${spec.slug}: plain words and in the sitemap`, () => {
    for (const text of [...spec.rule, spec.trap?.text ?? '']) {
      assert.ok(!text.includes('—'));
      for (const sentence of text.split(/(?<=[.?!])\s+/)) {
        assert.ok(sentence.split(/\s+/).length < 20, `sentence too long: ${sentence}`);
      }
    }
    const entry = sitemapByUrl.get(`${BASE}/stamp-duty-calculator/${spec.slug}`);
    assert.equal(entry?.lastModified, VERIFICATION['stamp-duty'].checkedOn);
  });
}

test('where the engine says to ask the sub-registrar, the page says so', () => {
  const model = buildStampAnswer(STAMP_DUTY_ANSWERS.find((a) => a.slug === 'sale-agreement')!);
  const html = renderToStaticMarkup(createElement(StampDutyAnswerPage, { model: model }));
  assert.ok(html.includes('Ask the sub-registrar'));
});

test('article structured data: maintainer as the About page states it, check date, no FAQ or rating', () => {
  const schema = buildArticleSchema({ headline: 'H', description: 'D', path: '/x', dateModified: VERIFICATION['court-fee'].checkedOn });
  assert.equal(schema['@type'], 'Article');
  assert.equal(schema.dateModified, VERIFICATION['court-fee'].checkedOn);
  assert.equal(schema.author.name, 'Sagar');
  assert.equal(schema.author.worksFor.name, 'filtercoffee.dev');
  assert.equal(schema.publisher.name, 'Thakkadi');
  const text = JSON.stringify(schema);
  for (const banned of ['FAQPage', 'HowTo', 'aggregateRating', 'Review']) assert.ok(!text.includes(banned));
  assert.equal(blogDateModified({ tags: ['court-fees'], date: '2026-03-22', updated: '2026-10-01' }), VERIFICATION['court-fee'].checkedOn);
  assert.equal(blogDateModified({ tags: ['bnss'], date: '2026-03-25' }), '2026-03-25');
});

test('rendered answer pages carry Article and breadcrumb data and no FAQ markup', () => {
  const html = renderToStaticMarkup(createElement(CourtFeeAnswerPage, { model: buildCourtFeeAnswer(COURT_FEE_ANSWERS[0]) }));
  assert.ok(html.includes('"@type":"Article"'));
  assert.ok(html.includes('"@type":"BreadcrumbList"'));
  assert.ok(!html.includes('FAQPage'));
});
