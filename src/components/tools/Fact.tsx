import type { ReactNode } from 'react';

export function Facts({ children }: { readonly children: ReactNode }) {
  return <dl className="tool-facts">{children}</dl>;
}

export function Fact({ label, children, num }: { readonly label: string; readonly children: ReactNode; readonly num?: boolean }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd className={num ? 'num' : undefined}>{children}</dd>
    </div>
  );
}
