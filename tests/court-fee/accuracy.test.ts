import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateCourtFee } from '../../src/lib/court-fee/fee-engine/calculator';
import { calculateRefund } from '../../src/lib/court-fee/fee-engine/refund';
import { getSuitTypeById } from '../../src/lib/court-fee/constants/suit-categories';
import { formatInWords } from '../../src/lib/court-fee/utils/format-currency';
import { validateSuitInputs } from '../../src/lib/court-fee/utils/validation';
import { restoreCourtFee } from '../../src/lib/url-params/restore-court-fee';

// Worked figures come from the DPAL consolidated Karnataka Court Fees Act
// (verify/sources/dpal-kcfsv-act-1958.pdf), checked 2026-12-10.
const fee = (suitTypeId: string, values: Record<string, number>) =>
  calculateCourtFee({ suitTypeId, values }).fee;

test('s.39(1): attachment suit is charged on the lower of 1/4 market value and the attachment amount, quartered once', () => {
  assert.equal(fee('set_aside_attachment', { marketValue: 8_00_000, attachmentAmount: 5_00_000 }), 13_625);
  assert.equal(fee('set_aside_attachment', { marketValue: 8_00_000, attachmentAmount: 1_00_000 }), 6_625);
});

test('Sch I Art 6: probate is 3% on 1,000 to 3 lakh plus the lesser of 5% on the rest or Rs 30,000', () => {
  assert.equal(fee('probate_standard', { amount: 1_000 }), 0);
  assert.equal(fee('probate_standard', { amount: 3_00_000 }), 8_970);
  assert.equal(fee('probate_standard', { amount: 3_00_001 }), 8_971);
  assert.equal(fee('probate_standard', { amount: 4_00_000 }), 13_970);
  assert.equal(fee('probate_standard', { amount: 20_00_000 }), 8_970 + 30_000);
});

test('probate result carries a note that some read Rs 30,000 as a cap on the whole fee', () => {
  const result = calculateCourtFee({ suitTypeId: 'probate_standard', values: { amount: 4_00_000 } });
  const note = result.notes?.[0] ?? '';
  assert.match(note, /30,000/);
  assert.match(note, /whole fee/);
  assert.ok(result.breakdown.every((step) => step.label !== 'Note' && step.label !== 'Computation'), 'prose is not in the table');
  assert.match(result.computation ?? '', /Rs\.\u00a08,970/);
  assert.doesNotMatch(result.computation ?? '', /Rs\. \d/, 'amounts use non-breaking spaces');
});

test('Sch I Art 7: certificate fee is the Art 6 fee on the debts, and 1.5 times on those added by extension', () => {
  const suit = getSuitTypeById('probate_extended_cert')!;
  assert.equal(suit.section, 'Art. 7');
  assert.equal(fee('probate_extended_cert', { debtsInCertificate: 3_00_000 }), 8_970);
  assert.equal(fee('probate_extended_cert', { debtsInCertificate: 3_00_000, debtsAddedByExtension: 1_00_000 }), 8_970 + 4_455);
});

const tiered: readonly [string, number][] = [
  ['partition_joint_possession', 30],
  ['administration', 20],
  ['interpleader', 20],
  ['residuary_civil', 20],
];
for (const [id, atFiveThousand] of tiered) {
  test(`${id}: Rs 100 below 10,000 and Rs 200 at 10,000 and above`, () => {
    assert.equal(fee(id, { shareValue: 5_000, amount: 5_000 }), atFiveThousand);
    assert.equal(fee(id, { shareValue: 5_001, amount: 5_001 }), 100);
    assert.equal(fee(id, { shareValue: 9_999, amount: 9_999 }), 100);
    assert.equal(fee(id, { shareValue: 10_000, amount: 10_000 }), 200);
  });
}

test('s.63(1): a rejected plaint is refunded in full', () => {
  const result = calculateRefund({ scenario: 'plaint_rejected', feesPaid: 1_000 });
  assert.equal(result.refundPercentage, 100);
  assert.equal(result.refundAmount, 1_000);
  assert.match(result.legalBasis, /63\(1\)/);
});

test('s.66(2)(c): appeal refund only when disposed of by agreement before hearing', () => {
  const result = calculateRefund({ scenario: 'appeal_before_hearing', feesPaid: 1_000 });
  assert.equal(result.refundPercentage, 100);
  assert.match(result.legalBasis, /66\(2\)\(c\)/);
  assert.match(result.description, /agreement/);
});

test('s.66(1): ADR refund cites Act 37 of 2020 from 31 July 2020', () => {
  const result = calculateRefund({ scenario: 'adr_settlement', feesPaid: 1_000 });
  assert.match(result.legalBasis, /66\(1\)/);
  assert.match(result.legalBasis, /Act 37 of 2020/);
  assert.doesNotMatch(result.legalBasis, /Ordinance/);
});

test('s.66(2)(a)-(b), s.63(2), s.64 and s.67: out-of-court settlement, time-barred appeal, remand proviso and mistaken payment', () => {
  const settled = calculateRefund({ scenario: 'suit_settled_before_evidence', feesPaid: 1_000 });
  assert.equal(settled.refundPercentage, 100);
  assert.equal(settled.refundAmount, 1_000);
  assert.match(settled.legalBasis, /66\(2\)\(a\)/);
  assert.match(settled.legalBasis, /Act 37 of 2020/);

  const timeBarred = calculateRefund({ scenario: 'appeal_time_barred', feesPaid: 1_000 });
  assert.equal(timeBarred.refundPercentage, 50);
  assert.equal(timeBarred.refundAmount, 500);
  assert.match(timeBarred.legalBasis, /63\(2\)/);

  const remand = calculateRefund({ scenario: 'remand_order', feesPaid: 1_000 });
  assert.equal(remand.refundPercentage, 100);
  assert.match(remand.legalBasis, /64/);
  assert.match(remand.description, /64\(2\)/);

  const mistake = calculateRefund({ scenario: 'mistaken_payment', feesPaid: 1_000 });
  assert.equal(mistake.refundPercentage, 100);
  assert.match(mistake.legalBasis, /67/);
});

test('slab-by-slab computation string is populated for ad valorem suits', () => {
  const slab1 = calculateCourtFee({ suitTypeId: 'money_suit', values: { amount: 10_000 } });
  assert.equal(slab1.computation, 'Schedule I, Art. 1, Slab i: 2.5% of Rs. 10,000 = Rs. 250');

  const slab12 = calculateCourtFee({ suitTypeId: 'money_suit', values: { amount: 45_00_000 } });
  assert.equal(
    slab12.computation,
    'Schedule I, Art. 1, Slab xii: Rs. 1,77,125 (up to Rs. 40,00,000) + 2.5% of Rs. 5,00,000 (Rs. 12,500) = Rs. 1,89,625',
  );

  const halfMv = calculateCourtFee({ suitTypeId: 'declaration_with_injunction_immovable', values: { marketValue: 20_00_000 } });
  assert.match(halfMv.computation ?? '', /^1\/2 of Rs\. 20,00,000 = Rs\. 10,00,000\. Schedule I, Art\. 1, Slab vi:/);

  const floor = calculateCourtFee({ suitTypeId: 'declaration_other', values: { plaintValue: 500 } });
  assert.match(floor.computation ?? '', /Raised from Rs\. 500 to minimum Rs\. 1,000\./);
});

test('review 90th-day labels and direct plaintFee option for review and general appeal', () => {
  assert.equal(getSuitTypeById('review_within_90d')!.label, 'Review Application (Before 90th Day)');
  assert.equal(getSuitTypeById('review_after_90d')!.label, 'Review Application (On or After 90th Day)');
  assert.equal(fee('appeal_general', { plaintFee: 200 }), 200);
  assert.equal(fee('review_within_90d', { plaintFee: 200 }), 100);
  assert.equal(fee('review_after_90d', { plaintFee: 200 }), 200);
});

test('zero-value validation allowed where statutorily valid', () => {
  assert.equal(
    validateSuitInputs({ finePremium: 0, avgAnnualRent: 1_20_000 }, getSuitTypeById('specific_perf_lease')!.inputFields),
    null,
  );
  assert.equal(
    validateSuitInputs({ amountDue: 0, principal: 10_00_000 }, getSuitTypeById('mortgage_redemption')!.inputFields),
    null,
  );
  assert.equal(fee('mortgage_redemption', { amountDue: 0, principal: 10_00_000 }), 17_125); // 1/4 of 10L = 2.5L
  assert.equal(
    validateSuitInputs({ principal: 10_00_000, interest: 0 }, getSuitTypeById('mortgage_foreclosure')!.inputFields),
    null,
  );
  assert.equal(
    validateSuitInputs({ awardedAmount: 0, claimedAmount: 10_00_000 }, getSuitTypeById('appeal_compensation')!.inputFields),
    null,
  );
  // Section 48: the acquiring body can appeal for a lower award. It pays on the same difference.
  const reduce = { awardedAmount: 50_00_000, claimedAmount: 20_00_000 };
  assert.equal(validateSuitInputs(reduce, getSuitTypeById('appeal_compensation')!.inputFields), null);
  assert.equal(fee('appeal_compensation', reduce), fee('appeal_compensation', { awardedAmount: 20_00_000, claimedAmount: 50_00_000 }));
  assert.ok(
    validateSuitInputs({ awardedAmount: 10_00_000, claimedAmount: 10_00_000 }, getSuitTypeById('appeal_compensation')!.inputFields),
  );
  assert.equal(
    validateSuitInputs({ debtsInCertificate: 0, debtsAddedByExtension: 2_00_000 }, getSuitTypeById('probate_extended_cert')!.inputFields),
    null,
  );
  assert.ok(
    validateSuitInputs({ debtsInCertificate: 0, debtsAddedByExtension: 0 }, getSuitTypeById('probate_extended_cert')!.inputFields),
  );
});

test('adoption Sec. 25 warns that Rs. 25 applies only in Civil Judge (formerly Junior Division)', () => {
  const r = calculateCourtFee({ suitTypeId: 'adoption', values: { propertyValue: 4_000 } });
  assert.equal(r.fee, 25);
  assert.match((r.notes ?? []).join(' '), /Sec\. 25\(a\)/);
  assert.match((r.notes ?? []).join(' '), /Sec\. 25\(b\)/);
});

test('Sch I Art 2(a): the insolvency entry is a compensation claim', () => {
  const suit = getSuitTypeById('insolvency_petition')!;
  assert.match(suit.label, /Compensation/);
  assert.equal(fee('insolvency_petition', { amount: 1_00_000 }), 3_313);
});

test('s.41: eviction suit adds the premium to one year of rent', () => {
  assert.equal(fee('landlord_tenant', { amount: 1_00_000 }), 6_625);
  assert.equal(fee('landlord_tenant', { amount: 1_00_000, premium: 50_000 }), 10_125);
});

test('s.32(5): sub-mortgagee seeking sale of the original property pays on the original claim', () => {
  assert.equal(fee('mortgage_sub_mortgage', { amount: 2_00_000 }), 13_625);
  assert.equal(fee('mortgage_sub_mortgage', { amount: 2_00_000, originalClaim: 5_00_000 }), 33_375);
});

test('s.40(e): no market value falls back to the s.47 fixed rates', () => {
  assert.equal(fee('specific_perf_other', { marketValue: 1_00_000 }), 6_625);
  assert.equal(fee('specific_perf_other', { subjectValue: 7_000 }), 100);
  assert.equal(fee('specific_perf_other', { subjectValue: 10_000 }), 200);
  assert.throws(() => fee('specific_perf_other', {}));
});

test('optional fields may be left empty but required ones may not', () => {
  const fields = getSuitTypeById('landlord_tenant')!.inputFields;
  assert.equal(validateSuitInputs({ amount: 1_00_000 }, fields), null);
  assert.equal(validateSuitInputs({ amount: 1_00_000, premium: 0 }, fields), null);
  assert.ok(validateSuitInputs({ premium: 5 }, fields));
});

test('a shared link without the optional field still restores', () => {
  const restored = restoreCourtFee({ g: 'E', s: 'landlord_tenant', v: JSON.stringify({ amount: 1_00_000 }) });
  assert.equal(restored?.result?.fee, 6_625);
});

const sections: readonly [string, string][] = [
  ['money_suit', 'Sec 21 / Art. 1'],
  ['mortgage_money_recovery', 'Sec 32(1)'],
  ['mortgage_co_mortgagee', 'Sec 32(4)'],
  ['mortgage_sub_mortgage', 'Sec 32(5)'],
  ['mortgage_redemption', 'Sec 32(8)'],
  ['mortgage_foreclosure', 'Sec 32(9)'],
  ['injunction_other', 'Sec 26(c)'],
  ['writ_petition', 'Sch II Art. 11(s)'],
];
for (const [id, section] of sections) {
  test(`${id} cites ${section}`, () => {
    assert.equal(getSuitTypeById(id)!.section, section);
  });
}

test('landlord-tenant result shows rent and premium on their own rows, then the total', () => {
  const r = calculateCourtFee({ suitTypeId: 'landlord_tenant', values: { amount: 1_20_000, premium: 50_000 } });
  const labels = r.breakdown.map((step) => step.label);
  assert.deepEqual(labels.slice(2, 5), ['Annual rent', 'Premium', 'Rent plus premium']);
  assert.equal(r.breakdown[4].value, 'Rs. 1,70,000');
});

test('fixed section 47 fee reads in plain words', () => {
  const r = calculateCourtFee({ suitTypeId: 'specific_perf_other', values: { subjectValue: 50_000 } });
  assert.ok(r.breakdown.some((step) => step.value === 'Fixed fee of Rs.\u00a0200 (section 47)'));
});

test('amounts in words start at 1 lakh: 13,970 is never "14.0 thousand"', () => {
  assert.equal(formatInWords(13_970), '13,970');
  assert.equal(formatInWords(1_00_000), '1 lakh');
  assert.equal(formatInWords(1_25_000), '1.25 lakh');
  assert.equal(formatInWords(2_50_00_000), '2.50 crore');
});
