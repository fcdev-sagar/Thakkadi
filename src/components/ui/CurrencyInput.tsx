'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';

interface CurrencyInputProps {
  readonly id: string;
  readonly label: string;
  readonly placeholder: string;
  readonly helpText?: string;
  readonly value: number | undefined;
  readonly onChange: (value: number) => void;
  readonly error?: string;
}

const MAX_DIGITS = 12;
const MAX_RUPEES = 999_999_999_999; // 9,99,99,99,99,999

function parseRupeeInput(rawInput: string): number | null {
  const withoutPrefix = rawInput
    .replace(/^\s*(?:Rs\.?|INR|₹)\s*/i, '')
    .replace(/[,\s]/g, '');

  const dotIndex = withoutPrefix.indexOf('.');
  if (dotIndex !== -1) {
    const intDigits = withoutPrefix.slice(0, dotIndex).replace(/[^0-9]/g, '').slice(0, MAX_DIGITS);
    const afterDot = withoutPrefix.slice(dotIndex + 1);
    if (!intDigits && !/^\d{1,2}$/.test(afterDot)) {
      return null;
    }
    if (/^\d{1,2}$/.test(afterDot)) {
      const parsed = parseFloat(`${intDigits || '0'}.${afterDot}`);
      if (!Number.isNaN(parsed) && parsed >= 0) {
        return Math.min(MAX_RUPEES, Math.round(parsed));
      }
    }
    if (!intDigits) return null;
    return Math.min(MAX_RUPEES, parseInt(intDigits, 10));
  }

  const digits = withoutPrefix.replace(/[^0-9]/g, '').slice(0, MAX_DIGITS);
  if (!digits) return null;
  const num = parseInt(digits, 10);
  return Number.isNaN(num) ? null : Math.min(MAX_RUPEES, num);
}

function countDigitsBeforeCursor(rawInput: string, cursor: number): number {
  const prefixMatch = rawInput.match(/^\s*(?:Rs\.?|INR|₹)\s*/i);
  const prefixLen = prefixMatch ? prefixMatch[0].length : 0;
  const dotInRest = rawInput.slice(prefixLen).indexOf('.');
  const integerEnd = dotInRest === -1 ? rawInput.length : prefixLen + dotInRest;
  const end = Math.max(prefixLen, Math.min(cursor, integerEnd));
  let count = 0;
  for (let i = prefixLen; i < end; i++) {
    const ch = rawInput[i];
    if (ch >= '0' && ch <= '9') {
      count++;
      if (count >= MAX_DIGITS) break;
    }
  }
  return count;
}

function cursorIndexForDigitCount(formatted: string, digitCount: number): number {
  if (!formatted || digitCount <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < formatted.length; i++) {
    const ch = formatted[i];
    if (ch >= '0' && ch <= '9') {
      seen++;
      if (seen === digitCount) return i + 1;
    }
  }
  return formatted.length;
}

/** Rounds down to two decimals, so the words never say more than the amount typed. */
export function formatLiveRupeeReadout(amount: number): string {
  if (amount >= 1_00_00_000) {
    const crore = amount / 1_00_00_000;
    const text = amount % 1_00_00_000 === 0
      ? crore.toLocaleString('en-IN')
      : (Math.floor(amount / 1_00_000) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `= Rs. ${text} Crore`;
  }
  if (amount >= 1_00_000) {
    const lakh = amount / 1_00_000;
    const text = amount % 1_00_000 === 0
      ? String(lakh)
      : (Math.floor(amount / 1_000) / 100).toFixed(2);
    return `= Rs. ${text} Lakh`;
  }
  return `= Rs. ${amount.toLocaleString('en-IN')}`;
}

/** What the box shows. A zero the user typed stays; an empty box stays empty. */
export function amountBoxText(value: number | undefined, typedZero: boolean): string {
  if (value && value > 0) return value.toLocaleString('en-IN');
  return value === 0 && typedZero ? '0' : '';
}

export default function CurrencyInput({
  id,
  label,
  placeholder,
  helpText,
  value,
  onChange,
  error,
}: CurrencyInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingDigitsRef = useRef<number | null>(null);

  const [typedZero, setTypedZero] = useState(false);
  const displayValue = amountBoxText(value, typedZero);

  useLayoutEffect(() => {
    const pending = pendingDigitsRef.current;
    const el = inputRef.current;
    if (pending !== null && el && document.activeElement === el) {
      const pos = cursorIndexForDigitCount(displayValue, pending);
      el.setSelectionRange(pos, pos);
      pendingDigitsRef.current = null;
    }
  }, [displayValue]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const rawInput = e.target.value;
      const selectionStart = e.target.selectionStart ?? rawInput.length;
      const digitsBefore = countDigitsBeforeCursor(rawInput, selectionStart);
      pendingDigitsRef.current = digitsBefore;

      const parsed = parseRupeeInput(rawInput);
      setTypedZero(parsed === 0);
      if (parsed !== null && parsed > 0) {
        onChange(parsed);
      } else {
        onChange(0);
      }

      requestAnimationFrame(() => {
        const pending = pendingDigitsRef.current;
        const el = inputRef.current;
        if (pending !== null && el && document.activeElement === el) {
          const pos = cursorIndexForDigitCount(el.value, pending);
          el.setSelectionRange(pos, pos);
          pendingDigitsRef.current = null;
        }
      });
    },
    [onChange]
  );

  const showReadout = typeof value === 'number' && value >= 1000;
  const describedBy = [
    showReadout ? `${id}-readout` : null,
    helpText ? `${id}-help` : null,
    error ? `${id}-error` : null,
  ]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <div className="form-group">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <div className="relative">
        <span className="form-input-prefix">Rs.</span>
        <input
          ref={inputRef}
          id={id}
          name={id}
          type="text"
          inputMode="numeric"
          className="form-input"
          placeholder={placeholder}
          value={displayValue}
          onChange={handleChange}
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
        />
      </div>
      {showReadout && (
        <p
          id={`${id}-readout`}
          className="font-mono tabular-nums text-xs mt-1.5"
          style={{ color: 'var(--color-text-secondary)' }}
          aria-live="polite"
        >
          {formatLiveRupeeReadout(value)}
        </p>
      )}
      {helpText && <p id={`${id}-help`} className="form-help">{helpText}</p>}
      {error && <p id={`${id}-error`} className="form-error">{error}</p>}
    </div>
  );
}
