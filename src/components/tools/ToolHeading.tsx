import type { ReactNode } from 'react';

export default function ToolHeading({ number, label, pill, title, children }: { readonly number: string; readonly label: string; readonly pill: string; readonly title: string; readonly children: ReactNode }) {
  return (
    <div className="calculator-heading mb-6">
      <p className="eyebrow calculator-kicker"><span>{number} / {label}</span><span className="jurisdiction-pill">{pill}</span></p>
      <h1 className="text-2xl font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)', letterSpacing: '-0.01em' }}>{title}</h1>
      {children}
    </div>
  );
}
