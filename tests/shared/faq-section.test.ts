import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import FAQSection from '../../src/components/shared/FAQSection';

test('the FAQ list is a group named by its own heading', () => {
  const html = renderToStaticMarkup(
    createElement(FAQSection, { items: [{ question: 'Q?', answer: 'A.' }], heading: 'Common questions' }),
  );
  const headingId = html.match(/<h2 id="([^"]+)"[^>]*>Common questions<\/h2>/)?.[1];
  assert.ok(headingId, 'the heading has an id');
  const list = html.match(/<div[^>]*class="faq-list"[^>]*>/)?.[0] ?? '';
  // A plain div cannot carry a name, so screen readers ignore the label without a role.
  assert.match(list, /role="group"/);
  assert.ok(list.includes(`aria-labelledby="${headingId}"`));
});
