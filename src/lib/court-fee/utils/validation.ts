import { z } from 'zod';

/**
 * Validates a positive currency value input (> 0)
 */
export const currencyValueSchema = z
  .number()
  .positive('Value must be greater than zero')
  .finite('Value must be a finite number')
  .max(1_000_00_00_000, 'Value cannot exceed Rs. 1,000 crore');

/**
 * Validates a non-negative currency value input (>= 0) for fields where zero is statutorily valid
 */
export const nonNegativeCurrencyValueSchema = z
  .number()
  .nonnegative('Value cannot be negative')
  .finite('Value must be a finite number')
  .max(1_000_00_00_000, 'Value cannot exceed Rs. 1,000 crore');

// Required fields where 0 is statutorily valid:
// - finePremium (specific_perf_lease, Sec. 40(c): lease without fine/premium)
// - amountDue (mortgage_redemption, Sec. 32(8): satisfied debt, fee on 1/4 principal)
// - interest (mortgage_foreclosure, Sec. 32(9): zero interest due)
// - awardedAmount (appeal_compensation, Sec. 48: wholly rejected claim, Rs. 0 awarded)
// - debtsInCertificate (probate_extended_cert, Art. 7: extension-only calculation when debtsAddedByExtension > 0)
const ZERO_ALLOWED_FIELD_IDS = new Set([
  'finePremium',
  'amountDue',
  'interest',
  'awardedAmount',
  'debtsInCertificate',
]);

/**
 * Validate all inputs for a suit type.
 * Returns either an error message or null (valid).
 */
export function validateSuitInputs(
  values: Record<string, number>,
  requiredFields: readonly { id: string; label: string; required?: boolean }[]
): string | null {
  const fieldIds = new Set(requiredFields.map((f) => f.id));

  for (const field of requiredFields) {
    const val = values[field.id];

    // Optional fields may be left empty (the input shows 0 once cleared).
    if (field.required === false && (val === undefined || val === null || val === 0)) continue;

    // Extension-only succession certificate: debtsInCertificate may be omitted or 0 when debtsAddedByExtension > 0.
    if (
      field.id === 'debtsInCertificate' &&
      (val === undefined || val === null || val === 0) &&
      (values['debtsAddedByExtension'] ?? 0) > 0
    ) {
      continue;
    }

    if (val === undefined || val === null) {
      return `${field.label} is required`;
    }

    const schema = ZERO_ALLOWED_FIELD_IDS.has(field.id)
      ? nonNegativeCurrencyValueSchema
      : currencyValueSchema;
    const result = schema.safeParse(val);
    if (!result.success) {
      return `${field.label}: ${result.error.issues[0].message}`;
    }
  }

  // Cross-field statutory checks
  if (fieldIds.has('debtsInCertificate') && fieldIds.has('debtsAddedByExtension')) {
    if ((values['debtsInCertificate'] ?? 0) <= 0 && (values['debtsAddedByExtension'] ?? 0) <= 0) {
      const certField = requiredFields.find((f) => f.id === 'debtsInCertificate');
      return `${certField?.label ?? 'Debts and Securities in the Certificate (Rs.)'}: Value must be greater than zero`;
    }
  }

  if (fieldIds.has('awardedAmount') && fieldIds.has('claimedAmount')) {
    if ((values['claimedAmount'] ?? 0) === (values['awardedAmount'] ?? 0)) {
      return 'The amount claimed in the appeal must be different from the amount awarded';
    }
  }

  if (fieldIds.has('amount') && fieldIds.has('plaintFee')) {
    if ((values['amount'] ?? 0) <= 0 && (values['plaintFee'] ?? 0) <= 0) {
      return 'Enter either the subject-matter value or the fee payable in the court of first instance';
    }
  }

  if (fieldIds.has('marketValue') && fieldIds.has('subjectValue')) {
    if ((values['marketValue'] ?? 0) <= 0 && (values['subjectValue'] ?? 0) <= 0) {
      return 'Enter the market value of the consideration, or the value of the subject matter if it has no market value';
    }
  }

  return null;
}
