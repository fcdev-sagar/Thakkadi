import assert from 'node:assert/strict';
import test from 'node:test';
import {
  compare, extractRegion, hashSource, htmlToLines, issueBody, issueTitle, problems, sha256,
  type KnownHashes, type Source,
} from '../../scripts/source-watch/lib';
import { caFor } from '../../scripts/source-watch/http';
import { detectSourceKind, getSources, isSkippedVerificationUrl } from '../../scripts/source-watch/sources';
import { VERIFICATION } from '../../src/data/verification';

const page = (token: string, rows: string[]) => `<!doctype html><html><head>
<script>var csrf = "${token}";</script><style>.a{color:red}</style><!-- built ${token} --></head>
<body><link href="/assets/style.css?${token}=" rel="stylesheet">
<ul>${rows.map((r) => `<li><a href="https://x.gov.in/doc/${r}.pdf?v=${token}#top">Act &amp; ${r}</a></li>`).join('')}</ul>
<p>Visitors:   ${token}</p></body></html>`;

const lines: Source = { id: 'a', label: 'A', url: 'https://x.gov.in/a', kind: 'html', region: { type: 'lines', pattern: 'stamp' } };
const links: Source = { id: 'b', label: 'B', url: 'https://x.gov.in/b', kind: 'html', region: { type: 'links', pattern: 'stamp.*\\.pdf$' } };
const pdf: Source = { id: 'c', label: 'C', url: 'https://x.gov.in/c.pdf', kind: 'pdf' };

test('a page that only changes in tokens, comments, scripts and counters hashes the same', () => {
  const one = Buffer.from(page('111', ['stamp-act', 'other']));
  const two = Buffer.from(page('999', ['stamp-act', 'other']));
  assert.equal(hashSource(lines, one), hashSource(lines, two));
  assert.equal(hashSource(links, one), hashSource(links, two));
});

test('a new matching line or link changes the hash', () => {
  const before = Buffer.from(page('1', ['stamp-act']));
  const after = Buffer.from(page('1', ['stamp-act', 'stamp-amendment']));
  assert.notEqual(hashSource(lines, before), hashSource(lines, after));
  assert.notEqual(hashSource(links, before), hashSource(links, after));
});

test('an empty watched region is an error, so a layout change is not read as no change', () => {
  assert.throws(() => hashSource(lines, Buffer.from('<p>nothing here</p>')), /region/);
});

test('pdf hashes use the raw bytes', () => {
  const bytes = Buffer.from([1, 2, 3, 4]);
  assert.equal(hashSource(pdf, bytes), sha256(bytes));
  assert.notEqual(hashSource(pdf, bytes), hashSource(pdf, Buffer.from([1, 2, 3, 5])));
});

test('text extraction decodes entities and collapses spaces', () => {
  assert.deepEqual(htmlToLines('<p>Court&nbsp;&nbsp;Fees &amp;   Suits</p><p>&#169; x</p>'), ['Court Fees & Suits', '\u00a9 x']);
  assert.equal(extractRegion('<a href="/Stamp.PDF?x=1">k</a>', { type: 'links', pattern: 'stamp' }), '/Stamp.PDF');
});

const known: KnownHashes = {
  updatedOn: '2026-12-10',
  sources: {
    a: { url: lines.url, kind: 'html', sha256: 'aaa' },
    b: { url: links.url, kind: 'html', sha256: 'bbb' },
  },
};

test('compare marks same, changed, new and failed sources', () => {
  const findings = compare(known, [lines, links, pdf], {
    a: { ok: true, sha256: 'aaa' },
    b: { ok: true, sha256: 'zzz' },
    c: { ok: true, sha256: 'ccc' },
  });
  assert.deepEqual(findings.map((f) => f.status), ['same', 'changed', 'new']);
  const failed = compare(known, [lines], { a: { ok: false, error: 'HTTP 503' } });
  assert.equal(failed[0].status, 'failed');
  assert.equal(compare(known, [lines], {})[0].status, 'failed');
});

test('only sources that need review make it into the issue', () => {
  const findings = compare(known, [lines, links, pdf], {
    a: { ok: true, sha256: 'aaa' },
    b: { ok: false, error: 'HTTP 404' },
    c: { ok: true, sha256: 'ccc' },
  });
  assert.equal(problems(findings).length, 2);
  const body = issueBody(findings, 'https://github.com/o/r/actions/runs/1');
  assert.match(body, /B: could not be fetched \(HTTP 404\)/);
  assert.match(body, /C: is not in the known list yet/);
  assert.doesNotMatch(body, /- A:/);
  assert.equal(issueTitle(findings), 'Official source check: 2 sources need review');
  assert.equal(issueTitle([findings[1]]), 'Official source check: 1 source needs review');
});

test('every official source in verification.ts is watched once with the right kind, skipping our own pages and bare indiacode root', () => {
  const sources = getSources();
  const watched = new Set(sources.map((s) => s.url));
  for (const record of Object.values(VERIFICATION)) {
    for (const source of record.sources) {
      assert.equal(watched.has(source.url), !isSkippedVerificationUrl(source.url), source.url);
    }
  }
  assert.equal(watched.has('https://indiacode.gov.in'), false);
  assert.equal(new Set(sources.map((s) => s.id)).size, sources.length);
  assert.equal(watched.size, sources.length, 'watched URLs are deduplicated');
  assert.ok(sources.some((s) => s.id === 'dpal-acts-2025'));
  assert.ok(sources.some((s) => s.id === 'dpal-acts-2026'));
  for (const s of sources) {
    if (/\.(html?|aspx?)$/i.test(new URL(s.url).pathname)) assert.equal(s.kind, 'html', s.url);
  }
  assert.equal(detectSourceKind('https://www.ncrb.gov.in/uploads/SankalanPortal/SectionTableBNS.html'), 'html');
  assert.equal(detectSourceKind('https://drt2chennai.tn.nic.in/ActsRules/DebtProc1993.htm'), 'html');
  assert.equal(detectSourceKind('https://consumeraffairs.gov.in/pages/consumer-protection-acts'), 'html');
  assert.equal(detectSourceKind('https://egazette.gov.in/WriteReadData/2023/250883.pdf'), 'pdf');
});

test('the extra certificate is trusted for karnataka.gov.in hosts only', () => {
  assert.ok((caFor('igr.karnataka.gov.in')?.length ?? 0) > 100);
  assert.ok((caFor('dpal.karnataka.gov.in')?.length ?? 0) > 100);
  assert.equal(caFor('www.sci.gov.in'), undefined);
  assert.equal(caFor('evilkarnataka.gov.in.example.com'), undefined);
});
