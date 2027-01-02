import assert from 'node:assert/strict';
import test from 'node:test';
import { MAX_DESCRIPTION_LENGTH, MAX_TITLE_LENGTH, PAGE_META, TITLE_SUFFIX } from '../../src/lib/seo/page-meta';
import { getCourtFeeStateLinks } from '../../src/lib/court-fees/state-links';
import { INSTRUMENTS } from '../../src/lib/stamp-duty/constants/instruments';
import { LEGAL_ACTS } from '../../src/data/laws/acts';
import { DOCUMENT_MANIFEST } from '../../src/data/laws/documents-manifest';
import { TOOL_ACTS, TOOLS, toolsForAct, type ToolKey } from '../../src/data/tool-links';

test('titles are under 60 characters once the site name is added, and descriptions are under 155', () => {
  const { 'court-fee-act': act, ...calculators } = PAGE_META;
  for (const [name, meta] of Object.entries(calculators)) {
    assert.ok((meta.title + TITLE_SUFFIX).length < MAX_TITLE_LENGTH, `${name} title is ${(meta.title + TITLE_SUFFIX).length} characters`);
    assert.ok(meta.description.length < MAX_DESCRIPTION_LENGTH, `${name} description is ${meta.description.length} characters`);
  }
  // The Act page shows its title without the site name.
  assert.ok(act.title.length < MAX_TITLE_LENGTH);
  assert.ok(act.description.length < MAX_DESCRIPTION_LENGTH, `act description is ${act.description.length} characters`);
});

test('the court fees Act page title is the wording searchers type, and the official name is unchanged', () => {
  assert.equal(PAGE_META['court-fee-act'].title, 'Karnataka Court Fee and Suit Valuation Act, 1958: PDF');
  assert.equal(LEGAL_ACTS.find((a) => a.id === 'karnataka-court-fees-act-1958')?.fullName, 'The Karnataka Court Fees and Suits Valuation Act, 1958');
});

test('the court fees Act has a PDF the page can link to', () => {
  const pdf = DOCUMENT_MANIFEST.find((d) => d.actId === 'karnataka-court-fees-act-1958');
  assert.equal(pdf?.provenance.mimeType, 'application/pdf');
  assert.equal(pdf?.provenance.filePath, '/laws/documents/karnataka-court-fees-act-1958.pdf');
});

test('titles and descriptions use the words people search and promise only what the tools do', () => {
  assert.match(PAGE_META['court-fee'].title, /^court fee calculator/i);
  assert.doesNotMatch(PAGE_META['court-fee'].title, /karnataka/i, 'the page serves every state');
  const states = getCourtFeeStateLinks();
  const named = states.filter((state) => PAGE_META['court-fee'].description.includes(state.name)).length;
  assert.ok(PAGE_META['court-fee'].description.includes(`and ${states.length - named} more`));
  assert.match(PAGE_META.limitation.title, /limitation period calculator/i);
  assert.match(PAGE_META.limitation.description, /limitation calculator/i);
  assert.match(PAGE_META.limitation.description, /suit/i);
  assert.match(PAGE_META.limitation.description, /cheque bounce/i);
  assert.doesNotMatch(PAGE_META.limitation.description, /not for suits/i);
  assert.doesNotMatch(PAGE_META.limitation.title, /appeals only|after a judgment/i);
  assert.match(PAGE_META['stamp-duty'].title, /stamp duty calculator karnataka/i);
  assert.ok(PAGE_META['stamp-duty'].description.includes(`${INSTRUMENTS.length} kinds of deed`));
  for (const meta of Object.values(PAGE_META)) {
    assert.doesNotMatch(`${meta.title} ${meta.description}`, /—|–/, 'no dashes except the plain hyphen');
  }
});

test('every Act a calculator links to exists, and each Act page lists its calculators', () => {
  const ids = new Set(LEGAL_ACTS.map((a) => a.id));
  for (const [tool, acts] of Object.entries(TOOL_ACTS) as [ToolKey, readonly string[]][]) {
    assert.ok(acts.length > 0);
    for (const id of acts) {
      assert.ok(ids.has(id), `${tool} links to unknown Act ${id}`);
      assert.ok(toolsForAct(id).some((t) => t.key === tool), `${id} links back to ${tool}`);
    }
  }
  // The money recovery calculator charges the fee under this Act too.
  assert.deepEqual(toolsForAct('karnataka-court-fees-act-1958').map((t) => t.href), [TOOLS['court-fee'].href, TOOLS['money-recovery'].href]);
  assert.deepEqual(toolsForAct('karnataka-stamp-act-1957').map((t) => t.href), [TOOLS['stamp-duty'].href]);
  assert.ok(toolsForAct('limitation-act-1963').some((t) => t.href === '/limitation-calculator'));
});
