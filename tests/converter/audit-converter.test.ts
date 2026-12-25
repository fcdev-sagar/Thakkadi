import assert from 'node:assert/strict';
import test from 'node:test';
import { PAIR_COPY } from '../../src/data/converter/pair-copy';
import { SECTION_CONTENT } from '../../src/data/converter/sections';
import { getPairData } from '../../src/lib/converter/data';
import { entryNotes, lookup, newToOldTable, oldToNewTable } from '../../src/lib/converter/core';

const ipc = getPairData('ipc-bns');
const crpc = getPairData('crpc-bnss');
const iea = getPairData('iea-bsa');

const found = (data: typeof ipc, q: string) =>
  lookup(data, q).results.flatMap((r) => r.entries.map((e) => `${r.direction} ${e.ref}`));

test('a law name before or after the number finds only that side', () => {
  for (const q of ['IPC 420', 'ipc420', 'I.P.C. 420', 'IPC section 420', 'section 420 IPC', 'u/s 420 IPC', 's. 420 of the Indian Penal Code']) {
    assert.deepEqual(found(ipc, q), ['old-to-new 420'], q);
  }
  for (const q of ['BNS 103', 'bns103', 'Sec. 103 BNS', 'B.N.S. 103']) {
    const hits = found(ipc, q);
    assert.ok(hits.length > 0 && hits.every((h) => h.startsWith('new-to-old 103')), `${q}: ${hits}`);
  }
  for (const q of ['CrPC 438', 'Cr.P.C. 438', 'cr pc s.438']) assert.deepEqual(found(crpc, q), ['old-to-new 438'], q);
  assert.deepEqual(found(crpc, 'BNSS 482'), ['new-to-old 482']);
  for (const q of ['IEA 65B', 'Evidence Act 65B', 'Indian Evidence Act section 65B']) {
    assert.ok(found(iea, q).every((h) => h.startsWith('old-to-new 65B')) && found(iea, q).length > 0, q);
  }
  assert.ok(found(iea, 'BSA 63').every((h) => h.startsWith('new-to-old 63')));
});

test('a law from another pair gives no match and names the right converter', () => {
  const r = lookup(ipc, 'BNSS 103');
  assert.deepEqual(r.results, []);
  assert.deepEqual(r.titles, []);
  assert.deepEqual(r.elsewhere, { law: 'BNSS', pair: 'crpc-bnss' });
  assert.equal(lookup(crpc, 'IPC 420').elsewhere?.pair, 'ipc-bns');
});

test('a bare number and a title word behave as before', () => {
  assert.ok(found(ipc, '302').some((h) => h.startsWith('old-to-new')));
  assert.ok(found(ipc, 'section 103').some((h) => h.startsWith('new-to-old')));
  assert.ok(lookup(ipc, 'cheating').titles.length > 0);
  assert.ok(lookup(ipc, 'sedition').elsewhere === undefined);
});

test('CrPC 125 and BNSS 144 quote the whole order clause, and say what "child" means', () => {
  const page = SECTION_CONTENT.find((c) => c.slug === 'crpc-125')!;
  for (const q of [page.oldQuotes[0], page.newQuotes[0]]) {
    const order = q.blocks.find((b) => b.label === '(1) the order')!.parts.map((p) => p.text).join('');
    assert.ok(order.endsWith('as such Magistrate thinks fit and to pay the same to such person as the Magistrate may from time to time direct:'), order);
  }
  assert.ok(page.changes.some((c) => /below eighteen/.test(c.text) && /2\(3\)/.test(c.text)));
  assert.ok(page.faqs.some((f) => /below eighteen/.test(f.answer)));
});

test('pending cases are those pending just before 1 July 2024', () => {
  const text = JSON.stringify([PAIR_COPY, SECTION_CONTENT]);
  assert.ok(!/pending on 1 July 2024/.test(text));
  assert.match(PAIR_COPY['crpc-bnss'].transition, /just before/);
  assert.match(PAIR_COPY['crpc-bnss'].transition, /FIR registered on or after 1 July 2024/);
  assert.match(PAIR_COPY['iea-bsa'].transition, /just before/);
  const inherent = SECTION_CONTENT.find((c) => c.slug === 'crpc-482')!;
  assert.ok(inherent.faqs.some((f) => /new petition/.test(f.answer) && /BNSS 528/.test(f.answer)));
});

test('the Explanations to IEA 90 and 90A are kept against BSA 80 and 81', () => {
  const rows = newToOldTable(iea);
  assert.deepEqual([...rows.find((e) => e.ref === '80')!.other], ['81', '90(Explanation)']);
  assert.deepEqual([...rows.find((e) => e.ref === '81')!.other], ['81A', '90A(Explanation)']);
});

test('BNS 178(1) to (5) are explained as Explanation clauses', () => {
  for (const n of ['1', '2', '3', '4', '5']) {
    const e = newToOldTable(ipc).find((x) => x.ref === `178(${n})`)!;
    assert.ok(entryNotes(ipc, e, 'new').some((x) => x.text.includes(`clause (${n}) of the Explanation`)), n);
  }
  const old230 = oldToNewTable(ipc).find((x) => x.ref === '230')!;
  assert.ok(entryNotes(ipc, old230, 'old').some((x) => x.text.includes('clause (2) of the Explanation')));
});
