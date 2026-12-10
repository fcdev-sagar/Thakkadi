'use client';

import ToolIcon, { type ToolKind } from '@/components/shared/ToolIcon';
import type { FilingPath } from '@/types/filing';

export type CalculatorPath = 'judgment' | FilingPath;

const PATHS: { value: CalculatorPath; label: string; description: string; icon: ToolKind }[] = [
  { value: 'judgment', label: 'After a judgment', description: 'Appeal, review, revision, SLP or execution of a decree', icon: 'scales' },
  { value: 'suit', label: 'Filing a suit', description: 'Money, goods, rent, contracts, land, mortgages and more', icon: 'document' },
  { value: 'cheque', label: 'Cheque bounce case', description: 'Notice and complaint dates under section 138', icon: 'fee' },
  { value: 'consumer', label: 'Consumer complaint', description: 'Two years to file, then appeal and review periods', icon: 'shield' },
  { value: 'written', label: 'Written statement', description: 'Reply to a summons in a suit, DRT or consumer case', icon: 'deadline' },
  { value: 'arbitration', label: 'Arbitration award', description: 'Set aside an award (section 34) or appeal (section 37)', icon: 'court' },
];

export default function FilingPathPicker({ onSelect }: { readonly onSelect: (path: CalculatorPath) => void }) {
  return (
    <div className="card limitation-wizard path-picker">
      <div className="wizard-heading">
        <h2 className="text-2xl font-extrabold mb-2" style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-display)', letterSpacing: '-0.01em' }}>
          What are you filing?
        </h2>
        <p style={{ color: 'var(--color-text-secondary)' }}>Choose one to work out the last date</p>
      </div>
      <div className="path-grid">
        {PATHS.map((path) => (
          <button key={path.value} type="button" className="selection-card" onClick={() => onSelect(path.value)}>
            <div className="flex items-start gap-4">
              <span className="choice-icon"><ToolIcon kind={path.icon} /></span>
              <div className="flex-1 min-w-0 text-left">
                <div className="font-semibold text-lg" style={{ color: 'var(--color-text-primary)' }}>{path.label}</div>
                <div className="text-sm mt-1" style={{ color: 'var(--color-text-secondary)' }}>{path.description}</div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
