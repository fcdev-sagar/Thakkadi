import assert from 'node:assert/strict';
import { test } from 'node:test';
import { INSTRUMENTS } from '../../src/lib/stamp-duty/constants/instruments';
import { validateStampDutyInput } from '../../src/lib/stamp-duty/utils/validation';
import { validateSuitInputs } from '../../src/lib/court-fee/utils/validation';
import { limitationParamsSchema } from '../../src/lib/url-params/schemas';

// These messages reach the person filling the form, so they must stay in plain words after a library update.

test('court fee amounts are refused in plain words', () => {
  const field = [{ id: 'amount', label: 'Amount' }];
  const cases: [number, string][] = [
    [-1, 'Amount: Value must be greater than zero'],
    [Infinity, 'Amount: Value must be a finite number'],
    [NaN, 'Amount: Value must be a finite number'],
    [1_000_00_00_001, 'Amount: Value cannot exceed Rs. 1,000 crore'],
  ];
  for (const [value, message] of cases) assert.equal(validateSuitInputs({ amount: value }, field), message);
  assert.equal(validateSuitInputs({ amount: 1_000_00_00_000 }, field), null);
});

test('stamp duty inputs are refused in plain words', () => {
  const sale = INSTRUMENTS[0];
  const message = (input: object) => {
    const result = validateStampDutyInput({ instrumentId: sale.id, ...input }, sale);
    return result.success ? null : result.error;
  };
  assert.equal(message({ propertyValue: -1 }), 'Value cannot be negative');
  assert.equal(message({ propertyValue: NaN }), 'Enter a valid amount');
  assert.equal(message({ leaseTermYears: 0 }), 'Lease term must be greater than zero');
  assert.equal(message({ shareCount: 1.5 }), 'Enter a whole number of shares');
});

test('a link with an unknown choice is dropped, and extra parameters are ignored', () => {
  assert.equal(limitationParamsSchema.safeParse({ ct: 'nonsense' }).success, false);
  assert.deepEqual(limitationParamsSchema.parse({ ct: 'civil', utm_source: 'x' }), { ct: 'civil' });
});
