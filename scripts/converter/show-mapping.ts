/**
 * Prints what the converter data says about an old-law reference and its neighbours.
 *   npx tsx scripts/converter/show-mapping.ts <ipc-bns|crpc-bnss|iea-bsa> <old reference, e.g. 420 or 156(3)>
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { formatRef, lookupOld, oldToNewTable, parseRef } from '../../src/lib/converter/core';
import type { PairData } from '../../src/lib/converter/types';

const [pairId, input] = process.argv.slice(2);
const data = JSON.parse(readFileSync(join(__dirname, '../../src/data/converter/generated', `${pairId}.json`), 'utf8')) as PairData;
const ref = parseRef(input ?? '');
if (!ref) throw new Error(`Cannot read reference "${input}"`);
const print = (e: ReturnType<typeof oldToNewTable>[number]) =>
  console.log(
    `${data.oldLaw} ${e.ref} "${e.title}" -> ${e.kind}${e.other.length ? ' ' + data.newLaw + ' ' + e.other.map(formatRef).join(', ') : ''}` +
      `${e.changed ? ' [table marks (Change)]' : ''}${e.flagged.length ? ' [flagged sub-sections: ' + e.flagged.join(', ') + ']' : ''}` +
      `${e.viaSecondSource ? ' [from the BPR&D table]' : ''}${e.notes.length ? '\n    notes: ' + e.notes.join(' | ') : ''}`,
  );
console.log('== Match');
for (const e of lookupOld(data, ref)) print(e);
console.log('== Nearby old-law sections (candidates for "neighbours")');
const table = oldToNewTable(data);
const at = table.findIndex((e) => e.section === ref.section);
for (const e of table.slice(Math.max(0, at - 6), at + 8)) print(e);
