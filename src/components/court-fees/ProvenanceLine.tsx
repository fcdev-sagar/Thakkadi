import type { Provenance } from '@/lib/court-fees/types';

interface Props {
  readonly provenance: Provenance;
}

/** Where a rule comes from: article, date, source and how sure we are. */
export default function ProvenanceLine({ provenance }: Props) {
  const confirmed = provenance.confidence === 'official';
  return (
    <p className="cf-source">
      <span className={`cf-badge ${confirmed ? 'cf-badge-ok' : 'cf-badge-warn'}`}>
        {confirmed ? 'Official text read' : 'Not yet confirmed from official text'}
      </span>{' '}
      {provenance.ref}. In force: {provenance.inForce}.{' '}
      <a href={provenance.sourceUrl} target="_blank" rel="noopener noreferrer">
        {provenance.sourceLabel}
      </a>
      .{provenance.note ? ` ${provenance.note}` : ''}
    </p>
  );
}
