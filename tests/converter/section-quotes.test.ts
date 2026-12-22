import assert from 'node:assert/strict';
import test from 'node:test';
import { HIGH_DEMAND } from '../../src/lib/converter/high-demand';
import { getPairData } from '../../src/lib/converter/data';
import { lookupOld, parseRef } from '../../src/lib/converter/core';
import { SECTION_CONTENT } from '../../src/data/converter/sections';
import type { SourceQuote } from '../../src/lib/converter/section-types';
import { normaliseForCompare, sectionText, type LawKey } from '../../scripts/converter/section-text';

const IN_REPO_LAWS = new Set<LawKey>(['crpc', 'bnss']);
const quoteText = (q: SourceQuote) => q.blocks.map((b) => b.parts.map((p) => p.text).join(''));

function isUnavailableExternalPdf(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = (err as NodeJS.ErrnoException).code;
  if (code === 'ENOENT' || code === 'EPERM' || code === 'EACCES') return true;
  const stderr = String((err as { stderr?: unknown }).stderr ?? '');
  return /Operation not permitted|No such file or directory/i.test(stderr);
}

function sentences(text: string): string[] {
  return text.split(/(?<=[.!?])\s+(?=[A-Z"(])/).filter(Boolean);
}

function assertPlain(text: string, where: string): void {
  assert.ok(!/[—–]/.test(text), `${where}: no em or en dash`);
  for (const s of sentences(text)) {
    const words = s.trim().split(/\s+/).length;
    assert.ok(words <= 24, `${where}: sentence too long (${words} words): ${s}`);
  }
}

test('there is a page for each of the twenty high-demand sections, and no others', () => {
  assert.deepEqual(SECTION_CONTENT.map((c) => c.slug).sort(), HIGH_DEMAND.map((h) => h.slug).sort());
  for (const h of HIGH_DEMAND) {
    const c = SECTION_CONTENT.find((x) => x.slug === h.slug)!;
    assert.equal(c.pair, h.pair, h.slug);
    assert.equal(c.oldRef, h.oldRef, h.slug);
  }
});

for (const c of SECTION_CONTENT) {
  test(`${c.slug}: quotes are word for word from the official text`, (t) => {
    const all = [...c.oldQuotes, ...c.newQuotes];
    assert.ok(c.oldQuotes.length >= 1 && c.newQuotes.length >= 1, 'has both an old and a new quote');
    for (const q of all) {
      let rawLines: string[];
      try {
        rawLines = sectionText(q.law, q.section);
      } catch (err) {
        if (!IN_REPO_LAWS.has(q.law) && isUnavailableExternalPdf(err)) {
          t.skip(`External source PDF for ${q.law} is unavailable in this environment`);
          return;
        }
        throw err;
      }
      const source = normaliseForCompare(rawLines.join(' '));
      for (const text of quoteText(q)) {
        assert.ok(text.trim().length > 20, `${q.law} ${q.section}: empty quote`);
        assert.ok(source.includes(normaliseForCompare(text)), `${c.slug}: not found in ${q.law} ${q.section}: ${text.slice(0, 120)}`);
      }
    }
  });

  test(`${c.slug}: the quotes belong to the sections the converter data names`, () => {
    const data = getPairData(c.pair);
    const entries = lookupOld(data, parseRef(c.oldRef)!);
    const newSections = new Set(entries.flatMap((e) => e.other.map((o) => /^\d+[A-Z]*/.exec(o)![0])));
    for (const q of c.newQuotes) assert.ok(newSections.has(q.section), `${c.slug}: new quote from ${q.section}, data says ${[...newSections].join(', ')}`);
    for (const q of c.oldQuotes) assert.equal(q.section, /^\d+[A-Z]*/.exec(c.oldRef)![0], c.slug);
  });

  test(`${c.slug}: titles, descriptions and wording follow the style rules`, () => {
    assert.ok(c.title.length <= 47, `title ${c.title.length} chars: ${c.title}`);
    assert.ok(c.description.length <= 154 && c.description.length >= 80, `description ${c.description.length} chars`);
    assertPlain(c.title, 'title');
    assertPlain(c.description, 'description');
    assert.ok(c.changes.length >= 1);
    for (const ch of c.changes) { assertPlain(ch.heading, 'heading'); assertPlain(ch.text, `${c.slug} change "${ch.heading}"`); }
    assert.ok(c.faqs.length >= 2 && c.faqs.length <= 4);
    for (const f of c.faqs) { assertPlain(f.question, 'faq question'); assertPlain(f.answer, `${c.slug} faq`); }
    assert.ok(c.neighbours.length >= 3 && c.neighbours.length <= 6);
    const data = getPairData(c.pair);
    for (const n of c.neighbours) {
      assertPlain(n.why, `${c.slug} neighbour ${n.ref}`);
      assert.ok(lookupOld(data, parseRef(n.ref)!).length > 0, `${c.slug}: neighbour ${n.ref} is not in the data`);
      assert.ok(!/\b(BNS|BNSS|BSA)\s+\d/.test(n.why), `${c.slug}: neighbour text must not state a new section number`);
    }
  });
}

test('no two pages share the same change text or the same description', () => {
  const descriptions = SECTION_CONTENT.map((c) => c.description);
  assert.equal(new Set(descriptions).size, descriptions.length);
  const changes = SECTION_CONTENT.flatMap((c) => c.changes.map((x) => x.text));
  assert.equal(new Set(changes).size, changes.length);
});
