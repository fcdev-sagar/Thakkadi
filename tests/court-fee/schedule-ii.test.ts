import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateCourtFee } from '../../src/lib/court-fee/fee-engine/calculator';
import { formatIndianCurrency } from '../../src/lib/court-fee/utils/format-currency';
import { validateSuitInputs } from '../../src/lib/court-fee/utils/validation';
import { getSuitTypeById } from '../../src/lib/court-fee/constants/suit-categories';

// Schedule II of the Karnataka Court Fees Act, 1958 (DPAL consolidated copy).
const run = (suitTypeId: string, values: Record<string, number> = {}) => calculateCourtFee({ suitTypeId, values });

test('Sch II Art 1: a matrimonial petition is Rs 100', () => {
  const result = run('matrimonial_petition');
  assert.equal(result.fee, 100);
  assert.equal(result.section, 'Sch II Art. 1');
  assert.equal(run('matrimonial_petition', { damages: 0 }).fee, 100);
});

test('Sch II Art 1: a specific claim for damages adds the Sch I Art 1 fee on the damages', () => {
  const damages = 5_00_000;
  const article1 = run('money_suit', { amount: damages }).fee;
  assert.ok(article1 > 0);
  const result = run('matrimonial_petition', { damages });
  assert.equal(result.fee, 100 + article1);
  assert.equal(result.effectiveValue, damages);
});

test('Sch II Art 18(1): Succession Act caveat is Rs 6.25 up to Rs 2,000 and Rs 12.50 above', () => {
  assert.equal(run('caveat_succession', { propertyValue: 1_000 }).fee, 6.25);
  assert.equal(run('caveat_succession', { propertyValue: 2_000 }).fee, 6.25);
  assert.equal(run('caveat_succession', { propertyValue: 2_001 }).fee, 12.5);
  assert.equal(run('caveat_succession', { propertyValue: 50_00_000 }).fee, 12.5);
});

test('Sch II Art 18(2): other caveats are Rs 10 in the High Court or the Tribunal and Rs 5 elsewhere', () => {
  assert.equal(run('caveat_high_court').fee, 10);
  assert.equal(run('caveat_other_court').fee, 5);
  assert.equal(run('caveat_other_court').section, 'Sch II Art. 18(2)');
});

test('Sch II Art 11(d): a complaint for an offence police cannot arrest for without warrant is Rs 1', () => {
  const result = run('criminal_complaint');
  assert.equal(result.fee, 1);
  assert.equal(result.section, 'Sch II Art. 11(d)');
});

test('money is shown with paise only when there are paise', () => {
  assert.equal(formatIndianCurrency(6.25), 'Rs. 6.25');
  assert.equal(formatIndianCurrency(12.5), 'Rs. 12.50');
  assert.equal(formatIndianCurrency(100), 'Rs. 100');
  assert.equal(formatIndianCurrency(1_00_000), 'Rs. 1,00,000');
});

test('the damages box is optional and the property value box is required', () => {
  const petition = getSuitTypeById('matrimonial_petition')!;
  assert.equal(petition.inputFields[0].required, false);
  assert.equal(validateSuitInputs({}, petition.inputFields), null);
  const caveat = getSuitTypeById('caveat_succession')!;
  assert.ok(validateSuitInputs({}, caveat.inputFields));
});
