'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import '@/styles/converter.css';
import { PAIR_CONFIG, type PairId } from '@/lib/converter/config';
import { anchorId, entryNotes, headline, lookup, otherSides, splitRef, type TableEntry } from '@/lib/converter/core';
import { HIGH_DEMAND } from '@/lib/converter/high-demand';
import type { PairData } from '@/lib/converter/types';
import { loadPair } from './loaders';

const MAX_CARDS = 8;

function pageFor(pair: PairId, oldRefs: readonly string[]): string | undefined {
  const base = PAIR_CONFIG[pair].slug;
  const hit = HIGH_DEMAND.find((h) => h.pair === pair && oldRefs.includes(h.oldRef));
  return hit ? `/${base}/${hit.slug}` : undefined;
}

function Card({ data, pair, side, entry }: { data: PairData; pair: PairId; side: 'old' | 'new'; entry: TableEntry }) {
  const mine = side === 'old' ? data.oldLaw : data.newLaw;
  const theirs = side === 'old' ? data.newLaw : data.oldLaw;
  const others = otherSides(data, side, entry);
  const notes = entryNotes(data, entry, side);
  const page = pageFor(pair, side === 'old' ? [entry.ref] : entry.other);
  const anchor = `#${anchorId(mine, entry.ref)}`;
  return (
    <li className="converter-result">
      <p className="converter-result-direction">{mine} to {theirs}</p>
      <h3 className="converter-result-answer">{headline(data, side, entry)}</h3>
      <ul className="converter-result-titles">
        <li><b>{mine} {splitRef(entry.ref).section}</b> {entry.title}</li>
        {others.map((o) => (
          <li key={o.ref}><b>{theirs} {splitRef(o.ref).section}</b> {o.title}</li>
        ))}
      </ul>
      {notes.length > 0 && (
        <ul className="converter-result-notes">
          {notes.map((n) => <li key={n.text} className={`converter-note ${n.tone === 'warn' ? 'converter-note-warn' : ''}`}>{n.text}</li>)}
        </ul>
      )}
      <p className="converter-result-links">
        {page && <Link href={page}>Read both texts side by side</Link>}
        <a href={anchor}>See it in the table</a>
      </p>
    </li>
  );
}

export default function ConverterSearch({ pair, examples }: { readonly pair: PairId; readonly examples: readonly string[] }) {
  const cfg = PAIR_CONFIG[pair];
  const [query, setQuery] = useState('');
  const [data, setData] = useState<PairData | null>(null);

  useEffect(() => {
    let live = true;
    loadPair(pair).then((d) => { if (live) setData(d); });
    return () => { live = false; };
  }, [pair]);

  const found = useMemo(() => (data && query.trim() ? lookup(data, query) : null), [data, query]);

  const cards = found
    ? found.results.flatMap((r) =>
        r.entries.map((entry) => ({ key: `${r.direction}-${entry.ref}`, side: (r.direction === 'old-to-new' ? 'old' : 'new') as 'old' | 'new', entry })),
      )
    : [];

  return (
    <section className="card converter-search" aria-labelledby="converter-search-title">
      <label id="converter-search-title" htmlFor="converter-q" className="converter-search-label">
        Type a section number from either law, or words from its title
      </label>
      <div className="converter-search-row">
        <input
          id="converter-q"
          className="form-input"
          type="search"
          inputMode="search"
          autoComplete="off"
          placeholder={`For example ${examples[0]} or ${cfg.newLaw} 103`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <ul className="converter-chips" aria-label="Common sections">
        <li className="converter-chips-label">Try:</li>
        {examples.map((ex) => (
          <li key={ex}><button type="button" className="converter-chip" onClick={() => setQuery(ex)}>{ex}</button></li>
        ))}
      </ul>

      <div aria-live="polite">
        {!query.trim() && <p className="converter-hint">The answer shows both ways. A number can be an {cfg.oldLaw} section and a {cfg.newLaw} section.</p>}
        {query.trim() && !data && <p className="converter-hint">Loading the table.</p>}
        {found?.elsewhere && (
          <p className="converter-hint">
            No section matches &quot;{query.trim()}&quot; in this table. For {found.elsewhere.law}, use the{' '}
            <Link href={`/${PAIR_CONFIG[found.elsewhere.pair].slug}`}>
              {PAIR_CONFIG[found.elsewhere.pair].oldLaw} to {PAIR_CONFIG[found.elsewhere.pair].newLaw} converter
            </Link>.
          </p>
        )}
        {found && !found.elsewhere && cards.length === 0 && found.titles.length === 0 && (
          <p className="converter-hint">
            No section matches &quot;{query.trim()}&quot;. Check the number, or try a word from the title, such as &quot;theft&quot;.
          </p>
        )}
        {cards.length > 0 && data && (
          <ul className="converter-results">
            {cards.slice(0, MAX_CARDS).map((c) => <Card key={c.key} data={data} pair={pair} side={c.side} entry={c.entry} />)}
            {cards.length > MAX_CARDS && <li className="converter-hint">Showing {MAX_CARDS} of {cards.length}. Type more of the number to narrow it.</li>}
          </ul>
        )}
        {found && found.titles.length > 0 && (
          <ul className="converter-results">
            {found.titles.map((t) => (
              <li key={`${t.law}-${t.section}`} className="converter-result">
                <button type="button" className="converter-chip" onClick={() => setQuery(t.section)}>
                  {t.law === 'old' ? cfg.oldLaw : cfg.newLaw} {t.section}
                </button>{' '}
                {t.title}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
