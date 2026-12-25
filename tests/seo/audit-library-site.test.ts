import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ActCard from '../../src/components/laws/ActCard';
import { LEGAL_ACTS } from '../../src/data/laws/acts';
import { CPC_SECTIONS } from '../../src/data/laws/cpc-1908';
import { FAMILY_COURTS_SECTIONS } from '../../src/data/laws/family-courts-act-1984';
import { SC_RULES_SECTIONS } from '../../src/data/laws/sc-rules-2013';
import { getPostBySlug } from '../../src/lib/blog/parser';
import { generateMetadata as blogMetadata } from '../../src/app/blog/[slug]/page';
import { metadata as blogIndexMetadata } from '../../src/app/blog/page';
import { metadata as lawsMetadata } from '../../src/app/laws/page';
import { MAX_DESCRIPTION_LENGTH } from '../../src/lib/seo/page-meta';
import { toolsForAct } from '../../src/data/tool-links';

test('law cards show the year once', () => {
  for (const act of LEGAL_ACTS) {
    const html = renderToStaticMarkup(createElement(ActCard, { act, sectionCount: 1 }));
    assert.ok(!html.includes(`${act.year}, ${act.year}`), act.id);
    assert.ok(html.includes(String(act.year)) || act.id === 'constitution', act.id);
  }
});

test('SC Rules Order XXII carries its Explanation and the current official URL', () => {
  const order = SC_RULES_SECTIONS.find((s) => s.id.endsWith('/order-xxii'))!;
  assert.match(order.fullText, /Explanation\.- For purposes of this rule, the expression 'order of refusal' means an order refusing .* article 134, as the case may be/);
  assert.equal(order.externalUrl, 'https://www.sci.gov.in/supreme-court-rules-2013/');
});

test('CPC Order XLVII matches the official print', () => {
  const { fullText } = CPC_SECTIONS.find((s) => s.id.endsWith('/order-xlvii'))!;
  assert.ok(fullText.includes('judgment.—'));
  assert.ok(fullText.includes('the case on which he applied for the review.'));
});

test('Family Courts s. 19(6) says it does not apply in Jammu and Kashmir and Ladakh', () => {
  const [section] = FAMILY_COURTS_SECTIONS;
  assert.match(section.summary!, /except in Jammu and Kashmir and Ladakh/);
  assert.match(section.fullText, /S\.O\. 1123\(E\).*S\.O\. 3774\(E\)/);
});

test('subordinate rules are not labelled a State Act', () => {
  assert.equal(LEGAL_ACTS.find((a) => a.id === 'karnataka-court-fees-rules-1960')?.category, 'court_rules');
});

test('Act pages name every calculator that uses them', () => {
  const names = (id: string) => toolsForAct(id).map((t) => t.href);
  assert.ok(names('consumer-protection-act-2019').includes('/consumer-court-fee-calculator'));
  for (const id of ['karnataka-court-fees-act-1958', 'limitation-act-1963', 'commercial-courts-act-2015']) {
    assert.ok(names(id).includes('/money-recovery-calculator'), id);
  }
});

test('the court fee post does not promise tribunal calculators on /court-fees', () => {
  const { content } = getPostBySlug('karnataka-court-fees-explained')!;
  assert.ok(!content.includes('all state and tribunal court fee calculators'));
  assert.ok(content.includes('href="/consumer-court-fee-calculator"'));
  assert.ok(content.includes('href="/drt-fee-calculator"'));
});

test('blog titles leave the brand to the layout template', async () => {
  assert.equal(blogIndexMetadata.title, 'Blog');
  const meta = await blogMetadata({ params: Promise.resolve({ slug: 'bnss-2023-what-changed' }) });
  assert.equal(meta.title, getPostBySlug('bnss-2023-what-changed')!.title);
});

test('the library description is within the length limit', () => {
  assert.ok(lawsMetadata.description!.length < MAX_DESCRIPTION_LENGTH);
});
