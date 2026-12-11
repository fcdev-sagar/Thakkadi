import Link from 'next/link';
import { getActBySlug } from '@/data/laws';
import { TOOL_ACTS, type ToolKey } from '@/data/tool-links';

/** Links from a calculator to the Acts it uses, in the Legal Library. */
export default function ToolActLinks({ tool }: { readonly tool: ToolKey }) {
  const acts = TOOL_ACTS[tool].flatMap((id) => {
    const act = getActBySlug(id);
    return act ? [act] : [];
  });

  return (
    <section className="tool-acts" aria-labelledby={`tool-acts-${tool}`}>
      <h2 id={`tool-acts-${tool}`} className="tool-acts-heading">Laws this calculator uses</h2>
      <ul className="tool-acts-list">
        {acts.map((act) => (
          <li key={act.id}>
            <Link href={`/laws/${act.id}`}>{act.fullName}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
