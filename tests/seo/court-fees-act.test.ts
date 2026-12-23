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
const SECTION_PATH = `${ACT_PATH}/section-24`;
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

test('only section 24 has a page of its own', () => {
  assert.deepEqual(SECTION_PAGES.map((p) => `${p.actSlug}/${p.slug}`), [`${ACT}/section-24`]);
  assert.equal(getSectionPage(ACT, 'section-35'), undefined);
  assert.equal(sectionPageHref(`${ACT}/section-24`), SECTION_PATH);
  assert.equal(sectionPageHref(`${ACT}/section-35`), undefined);
  const route = fs.readFileSync('src/app/laws/[actSlug]/[sectionSlug]/page.tsx', 'utf8');
  assert.match(route, /export const dynamicParams = false/);
});

test('the section 24 entry on the Act page links to its page', () => {
  const section = getSectionById(`${ACT}/section-24`)!;
  const html = renderToStaticMarkup(createElement(SectionEntry, { section }));
  assert.ok(html.includes(`href="${SECTION_PATH}"`));
});

test('section 24 page has its own title and description, and a sitemap entry', () => {
  const page = getSectionPage(ACT, 'section-24')!;
  assert.match(page.metaTitle, /^Section 24/);
  assert.ok(page.metaTitle.length < MAX_TITLE_LENGTH, `${page.metaTitle.length}`);
  assert.ok(page.metaDescription.length < MAX_DESCRIPTION_LENGTH, `${page.metaDescription.length}`);
  const entry = sitemap().find((e) => e.url === `https://thakkadi.in${SECTION_PATH}`);
  assert.equal(entry?.lastModified, page.textCheckedOn);
});

test('section 24 page shows the exact text, each clause, the source and engine fees', () => {
  const page = getSectionPage(ACT, 'section-24')!;
  const section = getSectionById(`${ACT}/section-24`)!;
  const html = renderToStaticMarkup(createElement(SectionExplainer, { page }));
  const escaped = renderToStaticMarkup(createElement('p', null, section.fullText)).slice(3, -4);
  assert.ok(html.includes(escaped), 'exact section text');
  for (const clause of ['24(a)', '24(b)', '24(c)', '24(d)']) assert.ok(html.includes(`Section ${clause}`), clause);
  assert.match(html, /Omitted by Act 13 of 1982/);
  assert.doesNotMatch(html, /Rs\. \d/, 'amounts stay on one line');
  assert.deepEqual(page.examples.map((e) => e.suitTypeId), [
    'declaration_with_possession', 'declaration_with_injunction_immovable', 'declaration_other',
  ]);
  for (const example of page.examples) {
    const result = calculateCourtFee({ suitTypeId: example.suitTypeId, values: { ...example.values } });
    assert.ok(html.includes(rupees(result.fee)), rupees(result.fee));
    assert.ok(html.includes(result.computation!.replace('&', '&amp;').replaceAll('Rs. ', 'Rs.\u00a0')), result.computation);
  }
  for (const href of ['/court-fee-calculator', '/court-fee-calculator/declaration-suit', ACT_PATH]) {
    assert.ok(html.includes(`href="${href}"`), href);
  }
  assert.ok(html.includes(`href="${VERIFICATION['court-fee'].sources[0].url}"`));
  assert.ok(html.includes(`dateTime="${page.textCheckedOn}"`));
  assert.ok(html.includes('"BreadcrumbList"'));
  assert.doesNotMatch(html.replace(escaped, ''), /—/);
});

test('the chart page and the court fees blog post link to the Act by name', () => {
  const chart = fs.readFileSync('src/app/court-fee-calculator/chart/page.tsx', 'utf8');
  assert.ok(chart.includes(`href="${ACT_PATH}"`));
  const post = fs.readFileSync('src/data/blog/karnataka-court-fees-explained.md', 'utf8');
  assert.ok(post.includes(`[Karnataka Court Fee and Suit Valuation Act, 1958](${ACT_PATH})`));
});
