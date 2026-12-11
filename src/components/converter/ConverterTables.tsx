import Link from 'next/link';
import '@/styles/converter.css';
import { PAIR_CONFIG, type PairId } from '@/lib/converter/config';
import { entryNotes, formatRef, newToOldTable, oldToNewTable, splitRef, type TableEntry } from '@/lib/converter/core';
import { getPairData } from '@/lib/converter/data';
import { HIGH_DEMAND } from '@/lib/converter/high-demand';
import type { PairData } from '@/lib/converter/types';

function anchorId(law: string, ref: string): string {
  return `${law.toLowerCase()}-${ref.toLowerCase().replace(/[()]+/g, '-').replace(/-+$/, '').replace(/--+/g, '-')}`;
}

function Rows({ data, pair, side, entries, linkPages, brief }: { data: PairData; pair: PairId; side: 'old' | 'new'; entries: readonly TableEntry[]; linkPages: boolean; brief: boolean }) {
  const mine = side === 'old' ? data.oldLaw : data.newLaw;
  const theirs = side === 'old' ? data.newLaw : data.oldLaw;
  const base = PAIR_CONFIG[pair].slug;
  return (
    <tbody>
      {entries.map((e, i) => {
        const sub = i > 0 && entries[i - 1].section === e.section && e.ref !== e.section;
        const page = linkPages && side === 'old' ? HIGH_DEMAND.find((h) => h.pair === pair && h.oldRef === e.ref) : undefined;
        const notes = entryNotes(data, e, side, brief);
        const label = formatRef(e.ref);
        return (
          <tr key={e.ref} id={anchorId(mine, e.ref)} className={sub ? 'converter-sub' : undefined}>
            <th scope="row">{page ? <Link href={`/${base}/${page.slug}`}>{label}</Link> : label}</th>
            <td>
              {sub ? '' : e.title}
              {notes.map((n) => (
                <span key={n.text} className={`converter-cell-note ${n.tone === 'warn' ? 'converter-cell-warn' : ''}`}>{n.text}</span>
              ))}
            </td>
            <td>
              {e.other.length > 0
                ? e.other.map((o, j) => (
                    <span key={o}>
                      {j > 0 && ', '}
                      <a href={`#${anchorId(theirs, o)}`}>{formatRef(o)}</a>
                    </span>
                  ))
                : e.kind === 'deleted' ? 'Deleted' : e.kind === 'repealed' ? 'Repealed earlier' : 'New section'}
            </td>
          </tr>
        );
      })}
    </tbody>
  );
}

export function TableOldToNew({ pair, linkPages = true, brief = false }: { readonly pair: PairId; readonly linkPages?: boolean; readonly brief?: boolean }) {
  const data = getPairData(pair);
  const cfg = PAIR_CONFIG[pair];
  return (
    <div className="converter-table-wrap">
      <table className="converter-table">
        <caption>{cfg.oldLaw} sections and the {cfg.newLaw} sections they correspond to</caption>
        <thead>
          <tr><th scope="col">{cfg.oldLaw}</th><th scope="col">Title and notes</th><th scope="col">Corresponds to {cfg.newLaw}</th></tr>
        </thead>
        <Rows data={data} pair={pair} side="old" entries={oldToNewTable(data)} linkPages={linkPages} brief={brief} />
      </table>
    </div>
  );
}

export function TableNewToOld({ pair, brief = false }: { readonly pair: PairId; readonly brief?: boolean }) {
  const data = getPairData(pair);
  const cfg = PAIR_CONFIG[pair];
  return (
    <div className="converter-table-wrap">
      <table className="converter-table">
        <caption>{cfg.newLaw} sections and the {cfg.oldLaw} sections they correspond to</caption>
        <thead>
          <tr><th scope="col">{cfg.newLaw}</th><th scope="col">Title and notes</th><th scope="col">Corresponds to {cfg.oldLaw}</th></tr>
        </thead>
        <Rows data={data} pair={pair} side="new" entries={newToOldTable(data)} linkPages={false} brief={brief} />
      </table>
    </div>
  );
}

export { splitRef };
