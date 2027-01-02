import Link from 'next/link';
import type { StateLink } from '@/lib/court-fees/state-links';
import '@/styles/state-picker.css';

interface Props {
  readonly states: readonly StateLink[];
  /** Name of the state whose calculator is on this page. */
  readonly current: string;
}

export default function StatePicker({ states, current }: Props) {
  return (
    <nav className="state-picker no-print" aria-labelledby="state-picker-label">
      <p id="state-picker-label" className="state-picker-label">Choose your state</p>
      <ul className="state-picker-list">
        {states.map((state) => (
          <li key={state.href}>
            <Link href={state.href} className="state-picker-link" aria-current={state.name === current ? 'page' : undefined}>
              {state.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
