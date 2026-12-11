'use client';

interface Option<T extends string> {
  readonly value: T;
  readonly label: string;
}

interface StampChoiceProps<T extends string> {
  readonly name: string;
  readonly label: string;
  readonly help?: string;
  readonly options: readonly Option<T>[];
  readonly selected: T | undefined;
  readonly onSelect: (value: T) => void;
  readonly layout?: 'list' | 'toggle';
  readonly error?: string;
}

/** One question with radio answers. Ids are `${name}-${value}` so errors can focus the first answer. */
export default function StampChoice<T extends string>({
  name, label, help, options, selected, onSelect, layout = 'toggle', error,
}: StampChoiceProps<T>) {
  const optionClass = layout === 'list' ? 'stamp-location-option' : 'stamp-toggle-option';
  const dotClass = layout === 'list' ? 'stamp-location-radio' : 'stamp-toggle-dot';
  return (
    <div className="form-group" role="radiogroup" aria-label={label} aria-invalid={error ? true : undefined} aria-describedby={error ? `${name}-error` : undefined}>
      <p className="form-label">{label}</p>
      <div className={layout === 'list' ? 'flex flex-col gap-2' : 'flex gap-3'}>
        {options.map((opt) => (
          <label key={opt.value} className={`${optionClass} ${selected === opt.value ? 'selected' : ''}`}>
            <input
              id={`${name}-${opt.value}`}
              type="radio"
              name={name}
              value={opt.value}
              checked={selected === opt.value}
              onChange={() => onSelect(opt.value)}
              className="sr-only"
            />
            <span className={dotClass} aria-hidden="true">
              {layout === 'list' && selected === opt.value && (
                <span style={{ width: '0.375rem', height: '0.375rem', background: 'white', borderRadius: '50%', display: 'block' }} />
              )}
            </span>
            <span className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>{opt.label}</span>
          </label>
        ))}
      </div>
      {help && <p className="form-help">{help}</p>}
      {error && <p id={`${name}-error`} role="alert" className="form-error">{error}</p>}
    </div>
  );
}
