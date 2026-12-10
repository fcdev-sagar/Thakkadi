import Link from 'next/link';
import type { ReactNode } from 'react';
import type { AnswerSource } from '@/data/answers/types';
import { VERIFICATION, type ToolId } from '@/data/verification';
import { formatDate } from '@/lib/answers/format';

/** A table that scrolls sideways on a phone and can be reached with the keyboard. */
export function AnswerTable({ label, wide, children }: { readonly label: string; readonly wide?: boolean; readonly children: ReactNode }) {
  return (
    <div className="answer-table-scroll" role="region" aria-label={label} tabIndex={0}>
      <table className={wide ? 'answer-table answer-table--wide' : 'answer-table'}>{children}</table>
    </div>
  );
}

export function SourceList({ sources }: { readonly sources: readonly AnswerSource[] }) {
  return (
    <ul className="answer-sources">
      {sources.map((source) => (
        <li key={source.label}>
          {source.url ? <a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a> : source.label}
        </li>
      ))}
    </ul>
  );
}

export function RelatedList({ heading, links }: { readonly heading: string; readonly links: readonly { readonly href: string; readonly label: string }[] }) {
  return (
    <nav className="answer-related" aria-label={heading}>
      <h2>{heading}</h2>
      <ul className="answer-links">
        {links.map((link) => (
          <li key={link.href}><Link href={link.href}>{link.label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}

/** The check date and the official source behind the figures on a page. */
export function CheckedLine({ tool }: { readonly tool: ToolId }) {
  const record = VERIFICATION[tool];
  return (
    <p className="answer-updated">
      Figures checked on <time dateTime={record.checkedOn}>{formatDate(record.checkedOn)}</time> against{' '}
      {record.sources.map((source, i) => (
        <span key={source.url}>
          {i > 0 && (i === record.sources.length - 1 ? ' and ' : ', ')}
          <a href={source.url} target="_blank" rel="noopener noreferrer">{source.label}</a>
        </span>
      ))}
      .
    </p>
  );
}

export function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
