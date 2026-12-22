import assert from 'node:assert/strict';
import test from 'node:test';
import { PAIR_CONFIG, PAIR_IDS } from '../../src/lib/converter/config';
import { getPairData } from '../../src/lib/converter/data';
import { anchorId, entryNotes, lookup, lookupNew, lookupOld, newToOldTable, oldToNewTable, parseRef, sectionTitle, splitRef } from '../../src/lib/converter/core';
import { SECTION_CONTENT } from '../../src/data/converter/sections';

const ipc = getPairData('ipc-bns');
const crpc = getPairData('crpc-bnss');
const iea = getPairData('iea-bsa');

function oldTo(data: ReturnType<typeof getPairData>, ref: string) {
  return lookupOld(data, parseRef(ref)!).find((e) => e.ref === ref);
}

test('every new-law section is covered: BNS 358, BNSS 531, BSA 170', () => {
  assert.equal(ipc.newSections.length, 358);
  assert.equal(crpc.newSections.length, 531);
  assert.equal(iea.newSections.length, 170);
  for (const data of [ipc, crpc, iea]) {
    const covered = new Set(newToOldTable(data).map((e) => e.section));
    for (const s of data.newSections) assert.ok(covered.has(s.n), `${data.newLaw} ${s.n} is missing from the table`);
  }
});

test('every section has a title and none carries a leftover table label', () => {
  for (const id of PAIR_IDS) {
    const data = getPairData(id);
    for (const s of [...data.newSections, ...data.oldSections]) {
      if (!('g' in s)) assert.ok(s.t.trim().length > 0, `${id} ${s.n} has no title`);
      assert.ok(!/\(Change\)/i.test(s.t), `${id} ${s.n} title holds "(Change)"`);
    }
  }
});

const HIGH_DEMAND: [string, string, string[]][] = [
  ['ipc-bns', '34', ['3(5)']],
  ['ipc-bns', '120B', ['61(2)']],
  ['ipc-bns', '302', ['103']],
  ['ipc-bns', '304B', ['80']],
  ['ipc-bns', '307', ['109']],
  ['ipc-bns', '323', ['115(2)']],
  ['ipc-bns', '354', ['74']],
  ['ipc-bns', '376', ['64']],
  ['ipc-bns', '379', ['303(2)']],
  ['ipc-bns', '406', ['316(2)']],
  ['ipc-bns', '420', ['318(4)']],
  ['ipc-bns', '498A', ['85', '86']],
  ['ipc-bns', '506', ['351(2)', '351(3)']],
  ['crpc-bnss', '41A', ['35(3)', '35(4)', '35(5)', '35(6)']],
  ['crpc-bnss', '125', ['144']],
  ['crpc-bnss', '154', ['173']],
  ['crpc-bnss', '156(3)', ['175(3)']],
  ['crpc-bnss', '438', ['482']],
  ['crpc-bnss', '482', ['528']],
  ['iea-bsa', '65B', ['63']],
];

for (const [pair, ref, expected] of HIGH_DEMAND) {
  test(`${pair}: ${ref} corresponds to ${expected.join(', ')}`, () => {
    const entry = oldTo(getPairData(pair as 'ipc-bns'), ref);
    assert.ok(entry, `no entry for ${ref}`);
    assert.equal(entry.kind, 'corresponds');
    for (const e of expected) assert.ok(entry.other.includes(e), `${ref} should list ${e}, got ${entry.other.join(', ')}`);
  });
}

test('sub-sections stay exact: 351(2) and 351(3) both come from IPC 506', () => {
  const back = lookupNew(ipc, parseRef('351(3)')!);
  assert.ok(back.some((e) => e.ref === '351(3)' && e.other.includes('506')));
  const sub = lookupNew(ipc, parseRef('318(4)')!).find((e) => e.ref === '318(4)')!;
  assert.deepEqual([...sub.other], ['420']);
});

test('round trip: every matched row can be found from both sides', () => {
  for (const id of PAIR_IDS) {
    const data = getPairData(id);
    const forward = oldToNewTable(data);
    const backward = newToOldTable(data);
    for (const row of data.rows) {
      if (row.s !== 'c') continue;
      for (const o of row.old) {
        const e = forward.find((x) => x.ref === o)!;
        for (const n of row.new) assert.ok(e.other.includes(n), `${id}: ${o} should list ${n}`);
      }
      for (const n of row.new) {
        const e = backward.find((x) => x.ref === n)!;
        for (const o of row.old) assert.ok(e.other.includes(o), `${id}: ${n} should list ${o}`);
      }
    }
  }
});

test('round trip: if A lists B then B lists A', () => {
  for (const id of PAIR_IDS) {
    const data = getPairData(id);
    const back = new Map(newToOldTable(data).map((e) => [e.ref, e]));
    for (const e of oldToNewTable(data)) {
      for (const n of e.other) assert.ok(back.get(n)?.other.includes(e.ref), `${id}: ${e.ref} -> ${n} has no way back`);
    }
  }
});

test('IPC 124A is deleted and BNS 152 is new, with no link between them', () => {
  const a = oldTo(ipc, '124A')!;
  assert.equal(a.kind, 'deleted');
  assert.deepEqual([...a.other], []);
  const b = lookupNew(ipc, parseRef('152')!).find((e) => e.ref === '152')!;
  assert.equal(b.kind, 'new');
  assert.deepEqual([...b.other], []);
});

test('IPC 142, 232, 247, 249 and 55A come from the second table and are marked', () => {
  for (const ref of ['142', '232', '247', '249', '55A']) {
    const e = oldTo(ipc, ref)!;
    assert.ok(e, ref);
    assert.equal(e.kind, 'corresponds', ref);
    assert.equal(e.viaSecondSource, true, ref);
  }
  assert.ok(oldTo(ipc, '142')!.other.includes('189(2)'));
  assert.ok(oldTo(ipc, '143')!.other.includes('189(2)'));
  assert.ok(oldTo(ipc, '55A')!.other.some((o) => o.startsWith('5')));
});

test('BNS 106(2) is marked not in force', () => {
  const e = lookupNew(ipc, parseRef('106(2)')!).find((x) => x.ref === '106(2)')!;
  assert.equal(e.notInForce, true);
});

test('BNSS 105, 107, 336 and 356 are new with an empty CrPC column', () => {
  for (const n of ['105', '107', '336', '356']) {
    const e = lookupNew(crpc, parseRef(n)!).find((x) => x.ref === n)!;
    assert.equal(e.kind, 'new', n);
    assert.equal(e.emptyOldColumn, true, n);
    assert.deepEqual([...e.other], [], n);
  }
});

test('IEA 65B sub-clauses deleted in the official table are kept', () => {
  for (const ref of ['65B(3)(a)', '65B(3)(d)', '65B(5)(b)']) assert.equal(oldTo(iea, ref)?.kind, 'deleted', ref);
});

test('sections repealed before the new laws are listed, not dropped', () => {
  const e = oldTo(ipc, '161')! ?? oldToNewTable(ipc).find((x) => x.section === '161');
  assert.ok(e);
  assert.equal(e.kind, 'repealed');
});

test('reference reading', () => {
  assert.deepEqual(parseRef(' 498a '), { section: '498A', path: '' });
  assert.deepEqual(parseRef('156 (3)'), { section: '156', path: '(3)' });
  assert.deepEqual(parseRef('65B(3)(a)'), { section: '65B', path: '(3)(a)' });
  assert.deepEqual(parseRef('304-B'), { section: '304B', path: '' });
  assert.equal(parseRef('theft'), null);
  assert.deepEqual(splitRef('318(4)'), { section: '318', path: '(4)' });
});

test('search shows both directions for a number that exists on both sides', () => {
  const result = lookup(ipc, '302');
  assert.ok(result.results.some((r) => r.direction === 'old-to-new' && r.entries.some((e) => e.other.includes('103'))));
  const bns = lookup(ipc, '103');
  assert.ok(bns.results.some((r) => r.direction === 'new-to-old' && r.entries.some((e) => e.other.includes('302'))));
});

test('search by words finds titles', () => {
  const hits = lookup(ipc, 'cheating').titles;
  assert.ok(hits.some((h) => h.law === 'old' && h.section === '415'));
});

test('titles resolve for both laws', () => {
  assert.match(sectionTitle(ipc, 'old', '420'), /Cheating/i);
  assert.match(sectionTitle(ipc, 'new', '318(4)'), /Cheating/i);
});

test('entryNotes flagged message always names oldLaw, never newLaw', () => {
  const old154 = oldTo(crpc, '154')!;
  assert.ok(old154.flagged.length > 0);
  const oldNotes = entryNotes(crpc, old154, 'old');
  assert.ok(oldNotes.some((n) => n.text.includes('without a separate CrPC partner')));
  assert.ok(!oldNotes.some((n) => n.text.includes('without a separate BNSS partner')));

  const new173 = lookupNew(crpc, parseRef('173')!).find((e) => e.ref === '173')!;
  const newNotes = entryNotes(crpc, new173, 'new');
  assert.ok(newNotes.some((n) => n.text.includes('without a separate CrPC partner')));
  assert.ok(!newNotes.some((n) => n.text.includes('without a separate BNSS partner')));
});

test('IPC 304A warns that BNS 106(2) is not yet in force, and high-value row notes are present', () => {
  const ipc304A = oldTo(ipc, '304A')!;
  const notes304A = entryNotes(ipc, ipc304A, 'old');
  assert.ok(notes304A.some((n) => n.tone === 'warn' && /106\(2\)/.test(n.text) && /S\.O\. 850\(E\)/.test(n.text) && /106\(1\)/.test(n.text)));

  assert.ok(entryNotes(ipc, oldTo(ipc, '309')!, 'old').some((n) => /226/.test(n.text)));
  assert.ok(entryNotes(ipc, oldTo(ipc, '124A')!, 'old').some((n) => /152/.test(n.text)));
  assert.ok(entryNotes(crpc, oldTo(crpc, '167')!, 'old').some((n) => /187\(2\)/.test(n.text)));
  assert.ok(entryNotes(iea, oldTo(iea, '27')!, 'old').some((n) => /Proviso to BSA 23\(2\)/i.test(n.text)));
});

test('zero broken table anchors across search results, table cross-links, and section pages', () => {
  for (const id of PAIR_IDS) {
    const data = getPairData(id);
    const oldEntries = oldToNewTable(data);
    const newEntries = newToOldTable(data);
    const rowIds = new Set([
      ...oldEntries.map((e) => anchorId(data.oldLaw, e.ref)),
      ...newEntries.map((e) => anchorId(data.newLaw, e.ref)),
    ]);
    assert.equal(rowIds.size, oldEntries.length + newEntries.length, `${id}: duplicate table row id`);

    for (const e of oldEntries) {
      assert.ok(rowIds.has(anchorId(data.oldLaw, e.ref)), `${id}: missing row id for ${data.oldLaw} ${e.ref}`);
      for (const o of e.other) {
        assert.ok(rowIds.has(anchorId(data.newLaw, o)), `${id}: broken cross-link ${data.oldLaw} ${e.ref} -> ${data.newLaw} ${o}`);
      }
    }
    for (const e of newEntries) {
      assert.ok(rowIds.has(anchorId(data.newLaw, e.ref)), `${id}: missing row id for ${data.newLaw} ${e.ref}`);
      for (const o of e.other) {
        assert.ok(rowIds.has(anchorId(data.oldLaw, o)), `${id}: broken cross-link ${data.newLaw} ${e.ref} -> ${data.oldLaw} ${o}`);
      }
    }
  }

  for (const c of SECTION_CONTENT) {
    const cfg = PAIR_CONFIG[c.pair];
    const data = getPairData(c.pair);
    const rowIds = new Set(oldToNewTable(data).map((e) => anchorId(data.oldLaw, e.ref)));
    const entries = lookupOld(data, parseRef(c.oldRef)!);
    const main = entries.find((e) => e.ref === c.oldRef) ?? entries[0];
    assert.ok(rowIds.has(anchorId(cfg.oldLaw, main.ref)), `${c.slug}: broken section-page table anchor`);
  }
});
