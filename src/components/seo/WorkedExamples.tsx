import '@/styles/examples.css';
import { EXAMPLES } from '@/lib/seo/examples';
import { VERIFICATION } from '@/data/verification';

const DATE_FORMAT = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Plain server-rendered answers, so search engines and answer engines can quote them. */
export default function WorkedExamples({ tool }: { readonly tool: keyof typeof EXAMPLES }) {
  const { lead, items } = EXAMPLES[tool]();
  const checkedOn = VERIFICATION[tool].checkedOn;

  return (
    <section className="worked-examples" aria-labelledby={`examples-${tool}`}>
      <h2 id={`examples-${tool}`} className="worked-examples-heading">Examples</h2>
      <p className="worked-examples-lead">{lead}</p>
      <ul className="worked-examples-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <p className="worked-examples-checked">
        Checked against the official text on{' '}
        <time dateTime={checkedOn}>{DATE_FORMAT.format(new Date(`${checkedOn}T00:00:00Z`))}</time>.
      </p>
    </section>
  );
}
