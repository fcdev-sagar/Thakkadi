import Link from 'next/link';
import { PAIR_CONFIG, PAIR_IDS, type PairId } from '@/lib/converter/config';

export default function ConverterSwitcher({
  active,
  isPairRoot = false,
}: {
  readonly active: PairId;
  readonly isPairRoot?: boolean;
}) {
  return (
    <nav aria-label="Criminal law section converters" className="mb-4">
      <ul className="flex flex-wrap items-center gap-2 list-none p-0 m-0">
        {PAIR_IDS.map((id) => {
          const cfg = PAIR_CONFIG[id];
          const selected = id === active;
          return (
            <li key={id} className="m-0">
              <Link
                href={`/${cfg.slug}`}
                aria-current={selected && isPairRoot ? 'page' : undefined}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-medium no-underline transition-colors"
                style={
                  selected
                    ? {
                        background: 'var(--color-accent)',
                        color: '#ffffff',
                        border: '1px solid var(--color-accent)',
                      }
                    : {
                        background: 'var(--color-surface)',
                        color: 'var(--color-text-primary)',
                        border: '1px solid var(--color-border)',
                      }
                }
              >
                <span>{cfg.oldLaw}</span>
                <span aria-hidden="true">&harr;</span>
                <span>{cfg.newLaw}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
