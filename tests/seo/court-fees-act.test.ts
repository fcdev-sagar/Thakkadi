import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import sitemap from '../../src/app/sitemap';
import CourtFeesActIntro from '../../src/components/laws/CourtFeesActIntro';
import CourtFeesActOverview from '../../src/components/laws/CourtFeesActOverview';
import SectionEntry from '../../src/components/laws/SectionEntry';
import SectionExplainer from '../../src/components/laws/SectionExplainer';
import { getSectionById, getSectionsForAct } from '../../src/data/laws';
import { SECTION_PAGES, getSectionPage, sectionPageHref } from '../../src/data/laws/section-pages';
import { calculateCourtFee } from '../../src/lib/court-fee/fee-engine/calculator';
import { AD_VALOREM_SLABS } from '../../src/lib/court-fee/constants/slabs';
import { rupees } from '../../src/lib/answers/format';
import { PAGE_META, MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH } from '../../src/lib/seo/page-meta';
import { VERIFICATION } from '../../src/data/verification';

const ACT = 'karnataka-court-fees-act-1958';
const ACT_PATH = `/laws/${ACT}`;
const WORDING = /Karnataka Court Fee and Suit Valuation Act/;

test('the Act page title and description use the words people type', () => {
  const { title, description } = PAGE_META['court-fee-act'];
  assert.match(title, WORDING);
  assert.match(title, /PDF/);
  assert.match(description, WORDING);
});

test('the Act page opens by saying what the Act is, with the PDF download', () => {
  const html = renderToStaticMarkup(createElement(CourtFeesActIntro));
  assert.match(html, WORDING);
  assert.match(html, /Karnataka Act 16 of 1958/);
  assert.ok(html.includes('href="/laws/documents/karnataka-court-fees-act-1958.pdf"'));
  assert.ok(html.includes('download=""'));
  assert.match(html, /2015 print/);
});

test('the Act page fee table is a real table with one row per slab', () => {
  const html = renderToStaticMarkup(createElement(CourtFeesActOverview));
  const body = html.match(/<tbody>(.*?)<\/tbody>/)?.[1] ?? '';
  assert.equal(body.match(/<tr>/g)?.length, AD_VALOREM_SLABS.length);
  for (const slab of AD_VALOREM_SLABS) {
    const rate = `${Number((slab.rate * 100).toFixed(2))}%`;
    const words = slab.threshold === 0 ? `${rate} of the value` : `${rate} of the amount above ${rupees(slab.threshold)}`;
    assert.ok(body.includes(words), slab.label);
    if (slab.baseFee > 0) assert.ok(body.includes(`${rupees(slab.baseFee)} + `), slab.label);
  }
});

test('the Act page lists every section it holds, each linking to its entry', () => {
  const html = renderToStaticMarkup(createElement(CourtFeesActOverview));
  for (const section of getSectionsForAct(ACT)) {
    assert.ok(html.includes(`href="#${section.id.split('/')[1]}"`), section.id);
  }
});

const PAGES = ['7', '21', '24', '29', '35', '38', '41', '49', '50'];
const nbsp = (text: string) => text.replaceAll('Rs. ', 'Rs.\u00a0').replaceAll('&', '&amp;').replaceAll("'", '&#x27;');

test('only the sections people search for have a page of their own', () => {
  assert.deepEqual(SECTION_PAGES.map((p) => p.slug), PAGES.map((n) => `section-${n}`));
  assert.equal(getSectionPage(ACT, 'section-25'), undefined);
  assert.equal(sectionPageHref(`${ACT}/section-24`), `${ACT_PATH}/section-24`);
  assert.equal(sectionPageHref(`${ACT}/section-25`), undefined);
  const route = fs.readFileSync('src/app/laws/[actSlug]/[sectionSlug]/page.tsx', 'utf8');
  assert.match(route, /export const dynamicParams = false/);
});

test('titles and descriptions differ between section pages', () => {
  assert.equal(new Set(SECTION_PAGES.map((p) => p.metaTitle)).size, SECTION_PAGES.length);
  assert.equal(new Set(SECTION_PAGES.map((p) => p.metaDescription)).size, SECTION_PAGES.length);
});

for (const page of SECTION_PAGES) {
  const path = `${ACT_PATH}/${page.slug}`;
  const section = getSectionById(`${ACT}/${page.slug}`)!;

  test(`${page.slug} is linked from the Act page, has its own title and a sitemap entry`, () => {
    const entryHtml = renderToStaticMarkup(createElement(SectionEntry, { section }));
    assert.ok(entryHtml.includes(`href="${path}"`));
    assert.ok(page.metaTitle.startsWith(`Section ${section.number}, `));
    assert.ok(page.metaTitle.length < MAX_TITLE_LENGTH, `${page.metaTitle.length}`);
    assert.ok(page.metaDescription.length < MAX_DESCRIPTION_LENGTH, `${page.metaDescription.length}`);
    const entry = sitemap().find((e) => e.url === `https://thakkadi.in${path}`);
    assert.equal(entry?.lastModified, page.textCheckedOn);
  });

  test(`${page.slug} shows the exact text, each part, the source and engine fees`, () => {
    const html = renderToStaticMarkup(createElement(SectionExplainer, { page }));
    const escaped = renderToStaticMarkup(createElement('p', null, section.fullText)).slice(3, -4);
    assert.ok(html.includes(escaped), 'exact section text');
    for (const clause of page.clauses) {
      const name = /^\d/.test(clause.label) ? `Section ${clause.label}` : clause.label;
      assert.ok(html.includes(`${name}: ${nbsp(clause.heading)}`), clause.label);
    }
    const own = html.replace(escaped, '');
    assert.doesNotMatch(own.replace(/<script.*?<\/script>/g, ''), /Rs\. \d/, 'amounts stay on one line');
    assert.doesNotMatch(own, /—|undefined|NaN|\.\./);
    assert.equal(new Set(page.examples.map((e) => e.label)).size, page.examples.length, 'example labels are unique');
    for (const example of page.examples) {
      const result = calculateCourtFee({ suitTypeId: example.suitTypeId, values: { ...example.values } });
      assert.ok(result.fee > 0, example.label);
      assert.ok(html.includes(rupees(result.fee)), rupees(result.fee));
      if (result.computation) assert.ok(html.includes(nbsp(result.computation)), result.computation);
    }
    for (const href of ['/court-fee-calculator', page.costPage.href, ACT_PATH, VERIFICATION['court-fee'].sources[0].url]) {
      assert.ok(html.includes(`href="${href}"`), href);
    }
    assert.ok(html.includes(`dateTime="${page.textCheckedOn}"`));
    assert.ok(html.includes('"BreadcrumbList"'));
  });
}

test('section page fees match amounts worked out by hand', () => {
  const fees = Object.fromEntries(SECTION_PAGES.map((page) => [page.slug.slice(8), page.examples.map((e) =>
    calculateCourtFee({ suitTypeId: e.suitTypeId, values: { ...e.values } }).fee)]));
  assert.deepEqual(fees, {
    7: [125, 375, 109_625],
    21: [33_375, 17_125],
    24: [51_125, 26_875, 3_750],
    29: [109_625, 25],
    35: [62_125, 200, 33_375],
    38: [39_375, 13_625],
    41: [12_225, 19_075],
    49: [33_375, 17_125, 200],
    50: [33_375, 125, 200],
  });
});

test('the chart page and the court fees blog post link to the Act by name', () => {
  const chart = fs.readFileSync('src/app/court-fee-calculator/chart/page.tsx', 'utf8');
  assert.ok(chart.includes(`href="${ACT_PATH}"`));
  const post = fs.readFileSync('src/data/blog/karnataka-court-fees-explained.md', 'utf8');
  assert.ok(post.includes(`[Karnataka Court Fee and Suit Valuation Act, 1958](${ACT_PATH})`));
});
