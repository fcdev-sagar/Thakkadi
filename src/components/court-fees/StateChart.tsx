import { computeFee, feeSummary, getFiling, scaleFeePaise, scaleRows } from '@/lib/court-fees/engine';
import { formatFee, formatMoney } from '@/lib/court-fees/format';
import type { Filing, StateCourtFees } from '@/lib/court-fees/types';
import ProvenanceLine from './ProvenanceLine';

interface Props {
  readonly state: StateCourtFees;
}

function TableScroll({ label, children }: { readonly label: string; readonly children: React.ReactNode }) {
  return (
    <div className="cf-scroll" role="region" aria-label={label} tabIndex={0}>
      {children}
    </div>
  );
}

function groupFilings(filings: readonly Filing[]): [string, Filing[]][] {
  const groups = new Map<string, Filing[]>();
  for (const filing of filings) groups.set(filing.group, [...(groups.get(filing.group) ?? []), filing]);
  return [...groups.entries()];
}

function exampleTitle(filing: Filing, value: number | undefined, option: string | undefined): string {
  if (value !== undefined) return `${filing.label}: ${formatMoney(value)}`;
  if (option && filing.fee.kind === 'choice') {
    return `${filing.label}: ${filing.fee.options.find((o) => o.id === option)?.label ?? ''}`;
  }
  return filing.label;
}

/** The full fee chart for a state, as plain HTML. It does not need JavaScript. */
export default function StateChart({ state }: Props) {
  const scale = state.scales[state.mainScale];
  const rows = scaleRows(scale);

  return (
    <>
      <section className="cf-section" aria-labelledby="cf-chart-heading">
        <h2 id="cf-chart-heading" className="cf-h2">
          Court fee chart for {state.name}
        </h2>
        <h3 className="cf-h3">{state.mainScaleTitle}</h3>
        <TableScroll label={`${state.name} plaint and appeal fee chart`}>
          <table className="slab-table cf-table">
            <caption className="sr-only">{state.mainScaleTitle}</caption>
            <thead>
              <tr>
                <th scope="col">Value of the claim</th>
                <th scope="col" className="text-right">Court fee</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.range}>
                  <th scope="row" className="tabular-nums">{row.range}</th>
                  <td className="text-right tabular-nums">{row.rule}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableScroll>
        <p className="cf-rounding">{state.rounding.text}</p>
        <ProvenanceLine provenance={state.mainScaleProvenance} />

        <h3 className="cf-h3">Fee at common values</h3>
        <TableScroll label={`${state.name} fee at common values`}>
          <table className="slab-table cf-table">
            <thead>
              <tr>
                <th scope="col">Value of the claim</th>
                <th scope="col" className="text-right">Court fee</th>
              </tr>
            </thead>
            <tbody>
              {state.checkpoints.map((value) => {
                const feePaise = scaleFeePaise(scale, value);
                const rounded = state.rounding.mode === 'rupee-up' ? Math.ceil(feePaise / 100) * 100 : feePaise;
                return (
                  <tr key={value}>
                    <th scope="row" className="tabular-nums">{formatMoney(value)}</th>
                    <td className="text-right tabular-nums">{formatFee(rounded / 100)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </TableScroll>
      </section>

      <section className="cf-section" aria-labelledby="cf-examples-heading">
        <h2 id="cf-examples-heading" className="cf-h2">
          Worked examples for {state.name}
        </h2>
        <ol className="cf-examples">
          {state.examples.map((example) => {
            const filing = getFiling(state, example.filingId);
            const outcome = computeFee(state, filing, { value: example.value, option: example.option });
            if (!outcome.ok) throw new Error(`Worked example failed for ${state.slug}/${example.filingId}`);
            return (
              <li key={`${example.filingId}-${example.value ?? example.option ?? 'fixed'}`} className="cf-example">
                <h3 className="cf-h3">{exampleTitle(filing, example.value, example.option)}</h3>
                <p className="cf-example-fee">Court fee: {formatFee(outcome.fee)}</p>
                <ul className="cf-steps">
                  {outcome.lines
                    .filter((line) => line.label !== 'Court fee')
                    .map((line, i) => (
                      <li key={`${line.label}-${i}`}>
                        {line.label}: {line.value}
                      </li>
                    ))}
                </ul>
                <p className="cf-basis">{example.basis}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="cf-section" aria-labelledby="cf-fixed-heading">
        <h2 id="cf-fixed-heading" className="cf-h2">
          Other fees in {state.name}
        </h2>
        <p className="cf-lead">
          Each row shows the fee, the section it comes from and whether the official text was read.
        </p>
        {groupFilings(state.filings).map(([group, items]) => (
          <div key={group}>
            <h3 className="cf-h3">{group}</h3>
            <ul className="cf-fees">
              {items.map((filing) => (
                <li key={filing.id} className="cf-fee-item">
                  <p className="cf-fee-label">{filing.label}</p>
                  <p className="cf-fee-amount">{feeSummary(state, filing)}</p>
                  {filing.hint && <p className="cf-cell-hint">{filing.hint}</p>}
                  <ProvenanceLine provenance={filing.provenance} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {state.refunds.length > 0 && (
        <section className="cf-section" aria-labelledby="cf-refund-heading">
          <h2 id="cf-refund-heading" className="cf-h2">
            Refund rules in {state.name}
          </h2>
          <ul className="cf-fees">
            {state.refunds.map((rule) => (
              <li key={rule.id} className="cf-fee-item">
                <p className="cf-fee-label">{rule.event}</p>
                <p className="cf-fee-amount">{rule.text}</p>
                <ProvenanceLine provenance={rule.provenance} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
