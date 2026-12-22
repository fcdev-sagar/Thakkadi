'use client';

import { useSyncExternalStore } from 'react';
import '@/styles/print.css';
import { VERIFICATION, type ToolId } from '@/data/verification';

const LONG_DATE = { day: 'numeric', month: 'long', year: 'numeric' } as const;

const today = () => new Date().toLocaleDateString('en-IN', LONG_DATE);
const subscribe = (onChange: () => void) => {
  window.addEventListener('beforeprint', onChange);
  return () => window.removeEventListener('beforeprint', onChange);
};

/** The date on the printed slip: read when the page prints, not when the result was first shown. */
function usePrintDate(): string {
  return useSyncExternalStore(subscribe, today, () => '');
}

interface HeaderProps {
  readonly tool: ToolId;
  readonly title: string;
  readonly actLine: string;
  /** Inputs shown on the slip when the result itself does not list them. */
  readonly inputs?: readonly { readonly label: string; readonly value: string }[];
}

/** The top of a printed fee slip. It is hidden on screen. Wrap the result in a `print-slip` element. */
export function PrintSlipHeader({ tool, title, actLine, inputs }: HeaderProps) {
  const checkedOn = new Date(`${VERIFICATION[tool].checkedOn}T00:00:00Z`).toLocaleDateString('en-IN', { ...LONG_DATE, timeZone: 'UTC' });
  return (
    <div className="print-only print-slip-header">
      <p className="print-slip-brand">Thakkadi</p>
      <h1>{title}</h1>
      <p>{actLine}</p>
      {inputs && (
        <dl className="print-slip-inputs">
          {inputs.map((input) => (
            <div key={input.label}>
              <dt>{input.label}</dt>
              <dd>{input.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <p>Rules checked against the official text on {checkedOn}.</p>
    </div>
  );
}

/** The bottom of a printed fee slip: the site address and the print date. */
export function PrintSlipFooter() {
  const printedOn = usePrintDate();
  return (
    <div className="print-only print-slip-footer">
      <span>thakkadi.in</span>
      <span>Printed on {printedOn}</span>
      <span>Indicative only. Not legal advice.</span>
    </div>
  );
}
