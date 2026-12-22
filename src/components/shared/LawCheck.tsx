import Link from 'next/link';
import { VERIFICATION, type ToolId } from '@/data/verification';

const DATE_FORMAT = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

function formatDate(iso: string): string {
  return DATE_FORMAT.format(new Date(`${iso}T00:00:00Z`));
}

export default function LawCheck({ tool, heading = 'Checked against the law' }: { readonly tool: ToolId; readonly heading?: string }) {
  const record = VERIFICATION[tool];
  const changes = [...record.changes].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className="law-check" aria-labelledby={`law-check-${tool}`}>
      <h2 id={`law-check-${tool}`} className="law-check-heading">
        {heading}
      </h2>
      <p className="law-check-lead">
        Last checked against the official text on{' '}
        <time dateTime={record.checkedOn}>{formatDate(record.checkedOn)}</time>
        {record.checkedBy ? ` by ${record.checkedBy}` : ''}.
        <span className="law-check-scope"> Covers: {record.scope}.</span>
      </p>

      <dl className="law-check-list">
        <div className="law-check-row">
          <dt>Official source</dt>
          <dd>
            <ul>
              {record.sources.map((source) => (
                <li key={source.url}>
                  <a href={source.url} target="_blank" rel="noopener noreferrer">
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </dd>
        </div>
        {changes.length > 0 && (
          <div className="law-check-row">
            <dt>Recent changes</dt>
            <dd>
              <ul>
                {changes.map((change) => (
                  <li key={`${change.date}-${change.text}`}>
                    <time dateTime={change.date} className="law-check-date">
                      {formatDate(change.date)}
                    </time>
                    {change.text}
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        )}
      </dl>

      <p className="law-check-report">
        See a number that looks wrong?{' '}
        <Link href={`/feedback?calculator=${tool}`}>Report it</Link> and it will be checked against the
        official text.
      </p>
    </section>
  );
}
