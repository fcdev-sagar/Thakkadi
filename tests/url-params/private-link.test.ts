import assert from 'node:assert/strict';
import { test } from 'node:test';
import vm from 'node:vm';
import { PRIVATE_LINK_SCRIPT, readInputs, shareLink, writeInputs } from '../../src/lib/url-params/private-link';

function browser(href: string, state: unknown = null) {
  const listeners: Record<string, (e: { stopImmediatePropagation(): void }) => void> = {};
  const page = {
    location: Object.assign(new URL(href), { reload() { page.reloads += 1; } }),
    history: {
      state,
      replaceState(next: unknown, _title: string, url?: string) {
        page.history.state = next;
        if (url !== undefined) page.location.href = new URL(url, page.location.href).href;
      },
    },
    addEventListener: (name: string, fn: (typeof listeners)[string]) => { listeners[name] = fn; },
    URLSearchParams,
    listeners,
    reloads: 0,
  };
  return page;
}
const load = (href: string, state?: unknown) => {
  const page = browser(href, state);
  vm.runInNewContext(PRIVATE_LINK_SCRIPT, page);
  return page;
};
const inputs = (page: ReturnType<typeof browser>) =>
  new URLSearchParams((page.history.state as { thakkadiInputs: { query: string } }).thakkadiInputs.query);

const CALC = 'https://thakkadi.in/court-fee-calculator';
const QUERY = 'g=A&s=money_suit&v=%7B%22amount%22%3A77777%7D';

test('shared links leave the address clean before analytics load, for new and older links', () => {
  for (const mark of ['#', '?']) {
    const page = load(`${CALC}${mark}${QUERY}`);
    assert.equal(page.location.href, CALC);
    assert.equal(inputs(page).get('v'), '{"amount":77777}');
  }
});

test('campaign tags stay, other pages are untouched, and ordinary section links still work', () => {
  assert.equal(load(`${CALC}?utm_source=whatsapp&${QUERY}`).location.href, `${CALC}?utm_source=whatsapp`);
  for (const href of ['https://thakkadi.in/feedback?calculator=stamp', 'https://thakkadi.in/laws/limitation-act-1963#article-133', `${CALC}#main-content`]) {
    assert.equal(load(href).location.href, href);
  }
});

test('a link pasted into an open calculator is cleaned, hidden from analytics, and reloaded', () => {
  const page = load(CALC);
  page.location.href = `${CALC}#${QUERY}`;
  let stopped = false;
  page.listeners.popstate({ stopImmediatePropagation: () => { stopped = true; } });
  assert.equal(page.location.href, CALC);
  assert.equal(stopped, true);
  assert.equal(page.reloads, 1);
});

test('saving inputs never changes the address, and the share link reopens them', () => {
  const page = browser(CALC);
  Object.assign(globalThis, { window: page });
  try {
    writeInputs({ g: 'A', s: 'money_suit', v: '{"amount":77777}' });
    assert.equal(page.location.href, CALC);
    assert.match(shareLink(), /^https:\/\/thakkadi\.in\/court-fee-calculator#g=A/);
    assert.equal(inputs(load(shareLink())).get('v'), '{"amount":77777}');
    writeInputs({ g: undefined, s: undefined, v: undefined });
    assert.equal(readInputs().toString(), '');
    assert.equal(shareLink(), CALC);
  } finally {
    Reflect.deleteProperty(globalThis, 'window');
  }
});
