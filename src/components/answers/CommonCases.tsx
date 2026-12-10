import Link from 'next/link';

export interface CommonCase {
  readonly href: string;
  readonly label: string;
}

/** A short list of answer pages, shown under a calculator so the pages can be reached. */
export default function CommonCases({ items }: { readonly items: readonly CommonCase[] }) {
  return (
    <section className="common-cases no-print" aria-labelledby="common-cases-heading">
      <h2 id="common-cases-heading">Common cases</h2>
      <ul>
        {items.map((item) => (
          <li key={item.href}><Link href={item.href}>{item.label}</Link></li>
        ))}
      </ul>
    </section>
  );
}
