import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateStampDuty } from '../../src/lib/stamp-duty/engine/calculator';
import { INSTRUMENTS, getInstrumentById } from '../../src/lib/stamp-duty/constants/instruments';
import { REGISTRATION_FEE_EFFECTIVE_DATE } from '../../src/lib/stamp-duty/constants/rates';
import { validateStampDutyInput } from '../../src/lib/stamp-duty/utils/validation';
import type { StampDutyInput } from '../../src/types/stamp-duty';

// Worked figures come from the DPAL consolidated Karnataka Stamp Act 1957 (up to Act 30 of 2025)
// and registration fee notification RD/46/MNMU/2025, checked 2026-12-10
// (research/thakkadi-seo/verify/report-verify.md).
const calc = (input: StampDutyInput) => calculateStampDuty(input);
const L = 1_00_000;

test('sale deed: 50 lakh resale in Greater Bengaluru is a flat 5% plus 10% cess, 2% surcharge and 2% registration', () => {
  const r = calc({ instrumentId: 'sale_deed', propertyValue: 50 * L, place: 'city' });
  assert.equal(r.stampDuty, 2_50_000);
  assert.equal(r.cess, 25_000);
  assert.equal(r.surcharge, 5_000);
  assert.equal(r.registrationFee, 1_00_000);
  assert.equal(r.totalPayable, 3_80_000);
  assert.equal(r.section, 'Art. 20(1)');
});

test('sale deed: rural surcharge is 3% of the duty', () => {
  const r = calc({ instrumentId: 'sale_deed', propertyValue: 50 * L, place: 'village' });
  assert.equal(r.cess, 25_000);
  assert.equal(r.surcharge, 7_500);
});

test('sale deed: town municipal council or town panchayat is urban, 2% surcharge', () => {
  const r = calc({ instrumentId: 'sale_deed', propertyValue: 50 * L, place: 'town' });
  assert.equal(r.surcharge, 5_000);
});

test('sale deed: there are no marginal slabs, 1 crore pays 5 lakh', () => {
  assert.equal(calc({ instrumentId: 'sale_deed', propertyValue: 1_00 * L, place: 'city' }).stampDuty, 5_00_000);
  assert.equal(calc({ instrumentId: 'sale_deed', propertyValue: 10 * L, place: 'city' }).stampDuty, 50_000);
});

test('Art. 20(2A): first sale of a flat pays 2% up to 20 lakh and 3% up to 45 lakh on the whole value', () => {
  const flat = (v: number) => calc({ instrumentId: 'sale_deed', propertyValue: v, place: 'city', isFirstSaleFlat: true });
  assert.equal(flat(20 * L).stampDuty, 40_000);
  assert.equal(flat(30 * L).stampDuty, 90_000);
  assert.equal(flat(45 * L).stampDuty, 1_35_000);
  assert.equal(flat(50 * L).stampDuty, 2_50_000);
});

test('first-sale flat just above 45 lakh pays 5% on the whole value', () => {
  const r = calc({ instrumentId: 'sale_deed', propertyValue: 45 * L + 100, place: 'city', isFirstSaleFlat: true });
  assert.equal(r.stampDuty, (45 * L + 100) * 0.05);
});

test('the first-sale flat concession is not inherited by other instruments', () => {
  for (const id of ['exchange_deed', 'gift_deed', 'mortgage_with_possession', 'agreement_to_sell_with_possession', 'poa_property_sale', 'trust_with_property']) {
    const r = calc({ instrumentId: id, propertyValue: 30 * L, place: 'city', isFirstSaleFlat: true, isFamilyRelation: false });
    assert.equal(r.stampDuty, 1_50_000, id);
  }
});

test('straight-percentage vs Rs 100 block rounding: Art. 20(1) is straight percentage, Art. 5(f) and Art. 5(e)(ii) use Rs 100 blocks', () => {
  const sale = calc({ instrumentId: 'sale_deed', propertyValue: 1_00_050, place: 'city' });
  assert.equal(sale.dutyValue, 1_00_050);
  assert.equal(sale.stampDuty, 5_003); // Math.ceil(5002.5)
  const jda = calc({ instrumentId: 'joint_development_agreement', propertyValue: 1_00_050 });
  assert.equal(jda.dutyValue, 1_00_100);
  assert.equal(jda.stampDuty, 2_002);
  assert.equal(jda.registrationFee, 2_002); // Art. III(a)(i): Rs 2 per Rs 100 or part thereof
  const dtd = calc({ instrumentId: 'deposit_title_deeds', propertyValue: 12_00_050 });
  assert.equal(dtd.dutyValue, 12_00_050);
  assert.equal(dtd.stampDuty, 6_001); // Math.ceil(6000.25)
});

test('family gift in Greater Bengaluru is 5,000 plus 500 cess plus 100 surcharge', () => {
  const r = calc({ instrumentId: 'gift_deed', propertyValue: 50 * L, place: 'city', isFamilyRelation: true });
  assert.equal(r.section, 'Art. 28(b)');
  assert.equal(r.stampDuty, 5_000);
  assert.equal(r.cess, 500);
  assert.equal(r.surcharge, 100);
  assert.equal(r.totalPayable, 5_600);
  assert.equal(r.registrationFee, null);
});

test('family fixed duty tiers: BMRDA is 5,000, council or town panchayat 3,000, elsewhere 1,000', () => {
  const duty = (place: 'city' | 'town' | 'village', inBmrda = false) =>
    calc({ instrumentId: 'gift_deed', place, inBmrda, isFamilyRelation: true, propertyValue: 10 * L }).stampDuty;
  assert.equal(duty('city'), 5_000);
  assert.equal(duty('town', true), 5_000);
  assert.equal(duty('town'), 3_000);
  assert.equal(duty('village', true), 5_000);
  assert.equal(duty('village'), 1_000);
});

test('family gift in a village still carries 3% surcharge on the fixed duty', () => {
  const r = calc({ instrumentId: 'gift_deed', place: 'village', isFamilyRelation: true, propertyValue: 10 * L });
  assert.equal(r.surcharge, 30);
  assert.equal(r.cess, 100);
});

test('family settlement carries cess only; family release carries neither', () => {
  const s = calc({ instrumentId: 'settlement_deed', place: 'city', isFamilyRelation: true, propertyValue: 10 * L });
  assert.deepEqual([s.stampDuty, s.cess, s.surcharge], [5_000, 500, 0]);
  const rel = calc({ instrumentId: 'release_deed', place: 'city', isFamilyRelation: true, propertyValue: 10 * L });
  assert.deepEqual([rel.stampDuty, rel.cess, rel.surcharge], [5_000, 0, 0]);
});

test('non-family gift 5% with cess and surcharge; non-family settlement 5% with cess only; non-family release 5% with none', () => {
  const g = calc({ instrumentId: 'gift_deed', place: 'city', isFamilyRelation: false, propertyValue: 50 * L });
  assert.deepEqual([g.stampDuty, g.cess, g.surcharge, g.registrationFee], [2_50_000, 25_000, 5_000, 1_00_000]);
  const s = calc({ instrumentId: 'settlement_deed', isFamilyRelation: false, propertyValue: 50 * L });
  assert.deepEqual([s.stampDuty, s.cess, s.surcharge, s.section], [2_50_000, 25_000, 0, 'Art. 48A(i)']);
  const r = calc({ instrumentId: 'release_deed', isFamilyRelation: false, propertyValue: 50 * L });
  assert.deepEqual([r.stampDuty, r.cess, r.surcharge, r.section], [2_50_000, 0, 0, 'Art. 45(a)']);
});

test('exchange 5% with cess, surcharge and registration', () => {
  const r = calc({ instrumentId: 'exchange_deed', propertyValue: 50 * L, place: 'city' });
  assert.deepEqual([r.stampDuty, r.cess, r.surcharge, r.registrationFee, r.section], [2_50_000, 25_000, 5_000, 1_00_000, 'Art. 26']);
});

test('agreement to sell without possession is 0.5% with a minimum of 500', () => {
  const small = calc({ instrumentId: 'agreement_to_sell_without_possession', propertyValue: 50_000 });
  assert.equal(small.stampDuty, 500);
  assert.equal(small.section, 'Art. 5(e)(ii)');
  assert.equal(calc({ instrumentId: 'agreement_to_sell_without_possession', propertyValue: 50 * L }).stampDuty, 25_000);
  assert.equal(small.cess + small.surcharge, 0);
});

test('agreement to sell with possession is 5%, with no cess or surcharge added and an unconfirmed note', () => {
  const r = calc({ instrumentId: 'agreement_to_sell_with_possession', propertyValue: 50 * L });
  assert.deepEqual([r.stampDuty, r.cess, r.surcharge, r.registrationFee, r.section], [2_50_000, 0, 0, null, 'Art. 5(e)(i)']);
  assert.match(r.notes.join(' '), /unconfirmed/i);
});

test('JDA is a flat 2% with Art. III(a)(i) registration fee and updated developer/owner value label', () => {
  const r = calc({ instrumentId: 'joint_development_agreement', propertyValue: 1_00 * L });
  assert.deepEqual([r.stampDuty, r.cess, r.surcharge, r.registrationFee, r.section], [2_00_000, 0, 0, 2_00_000, 'Art. 5(f)']);
  assert.match(getInstrumentById('joint_development_agreement')?.valueLabel ?? '', /developer's undivided land share/i);
  assert.match(getInstrumentById('joint_development_agreement')?.valueLabel ?? '', /refundable deposit/i);
});

test('mortgage with possession is 5% of the amount secured with surcharge only; without possession 0.5% with no minimum', () => {
  const a = calc({ instrumentId: 'mortgage_with_possession', propertyValue: 50 * L, place: 'city' });
  assert.deepEqual([a.stampDuty, a.cess, a.surcharge, a.registrationFee, a.section], [2_50_000, 0, 5_000, 1_00_000, 'Art. 34(a)']);
  const b = calc({ instrumentId: 'mortgage_without_possession', propertyValue: 10_000, place: 'village' });
  assert.deepEqual([b.stampDuty, b.cess, b.surcharge, b.registrationFee, b.section], [50, 0, 2, null, 'Art. 34(b)']);
});

test('small-mortgage surcharge provisos: <= 2,000 village and <= 2,500 town pay 0 surcharge; above those thresholds > 0', () => {
  for (const id of ['mortgage_with_possession', 'mortgage_without_possession'] as const) {
    assert.equal(calc({ instrumentId: id, propertyValue: 2_000, place: 'village' }).surcharge, 0, `${id} village 2000`);
    assert.ok(calc({ instrumentId: id, propertyValue: 2_001, place: 'village' }).surcharge > 0, `${id} village 2001`);
    assert.equal(calc({ instrumentId: id, propertyValue: 2_500, place: 'town' }).surcharge, 0, `${id} town 2500`);
    assert.ok(calc({ instrumentId: id, propertyValue: 2_501, place: 'town' }).surcharge > 0, `${id} town 2501`);
    assert.ok(calc({ instrumentId: id, propertyValue: 2_000, place: 'city' }).surcharge > 0, `${id} city 2000`);
  }
});

test('deposit of title deeds is 0.5% with a minimum of 500 for loans up to 10 lakh', () => {
  assert.equal(calc({ instrumentId: 'deposit_title_deeds', propertyValue: 50_000 }).stampDuty, 500);
  assert.equal(calc({ instrumentId: 'deposit_title_deeds', propertyValue: 10 * L }).stampDuty, 5_000);
  assert.equal(calc({ instrumentId: 'deposit_title_deeds', propertyValue: 20 * L }).stampDuty, 10_000);
  assert.equal(getInstrumentById('deposit_title_deeds')?.section, 'Art. 6(1)');
});

test('lease up to one year: 0.5%, capped at 500 for residential only', () => {
  const lease = (leaseUse: 'residential' | 'commercial', annualRent: number) =>
    calc({ instrumentId: 'lease_short_term', leaseTermYears: 1, leaseUse, annualRent, premium: 0 });
  assert.equal(lease('residential', 12_000).stampDuty, 60);
  assert.equal(lease('residential', 10 * L).stampDuty, 500);
  assert.equal(lease('commercial', 10 * L).stampDuty, 5_000);
});

test('lease bands: 1% up to 10 years, 2% up to 20, 3% up to 30, on average annual rent plus premium', () => {
  const lease = (years: number) =>
    calc({ instrumentId: 'lease_short_term', leaseTermYears: years, leaseUse: 'commercial', annualRent: 1_00_000, premium: 4_00_000 });
  assert.equal(lease(5).stampDuty, 5_000);
  assert.equal(lease(10).stampDuty, 5_000);
  assert.equal(lease(11).stampDuty, 10_000);
  assert.equal(lease(20).stampDuty, 10_000);
  assert.equal(lease(21).stampDuty, 15_000);
  assert.equal(lease(30).stampDuty, 15_000);
  assert.equal(lease(5).section, 'Art. 30(1)');
  assert.equal(lease(5).cess + lease(5).surcharge, 0);
  assert.equal(lease(5).registrationFee, null);
});

test('lease over 30 years is 5% of the higher of rent plus premium or market value', () => {
  const r = calc({ instrumentId: 'lease_long_term', leaseTermYears: 40, annualRent: 1 * L, premium: 0, propertyValue: 50 * L, isPerpetual: false });
  assert.deepEqual([r.stampDuty, r.cess, r.surcharge, r.registrationFee], [2_50_000, 0, 0, 1_00_000]);
  const rent = calc({ instrumentId: 'lease_long_term', leaseTermYears: 40, annualRent: 2_00_00_000, premium: 0, propertyValue: 50 * L, isPerpetual: false });
  assert.equal(rent.stampDuty, 10_00_000);
});

test('lease in perpetuity also carries cess and surcharge', () => {
  const r = calc({ instrumentId: 'lease_long_term', annualRent: 1 * L, premium: 0, propertyValue: 50 * L, isPerpetual: true, place: 'city' });
  assert.deepEqual([r.stampDuty, r.cess, r.surcharge], [2_50_000, 25_000, 5_000]);
});

test('transfer of lease is 5% (Art. 53), surrender of lease is Rs 200 (Art. 51(b))', () => {
  const t = calc({ instrumentId: 'transfer_of_lease', propertyValue: 10 * L });
  assert.deepEqual([t.stampDuty, t.cess, t.surcharge, t.section], [50_000, 0, 0, 'Art. 53']);
  const s = calc({ instrumentId: 'surrender_of_lease' });
  assert.deepEqual([s.stampDuty, s.section], [200, 'Art. 51(b)']);
});

test('fractional-year leases: 11 months (0.92 yr) pays 0.5% (capped at 500 residential), 18 months (1.5 yr) pays 1%', () => {
  const need = (input: StampDutyInput) => validateStampDutyInput(input, getInstrumentById(input.instrumentId)!);
  assert.equal(need({ instrumentId: 'lease_short_term', leaseTermYears: 0.92, leaseUse: 'residential', annualRent: 2_40_000, premium: 1_00_000 }).success, true);
  assert.equal(need({ instrumentId: 'lease_short_term', leaseTermYears: 0.92, annualRent: 2_40_000 }).success, false, 'use required for <= 1 yr');
  assert.equal(need({ instrumentId: 'lease_short_term', leaseTermYears: 1.5, annualRent: 2_40_000, premium: 1_00_000 }).success, true);
  const elevenMo = calc({ instrumentId: 'lease_short_term', leaseTermYears: 0.92, leaseUse: 'residential', annualRent: 2_40_000, premium: 1_00_000 });
  assert.equal(elevenMo.stampDuty, 500);
  const eighteenMo = calc({ instrumentId: 'lease_short_term', leaseTermYears: 1.5, annualRent: 2_00_000, premium: 1_00_000 });
  assert.equal(eighteenMo.stampDuty, 3_000); // 1% of 3,00,000
});

// Art. 41(eb) charges only a power given outside the family, so the family fixed duty falls under clauses (a)-(d), (h) (Karnataka Stamp Act, pp. 82-84).
test('powers of attorney: non-family sale 5% (unconfirmed add-ons), family sale 500/1,000 without cess/surcharge, general 500/1,000', () => {
  const sale = calc({ instrumentId: 'poa_property_sale', propertyValue: 50 * L, isFamilyRelation: false });
  assert.deepEqual([sale.stampDuty, sale.cess, sale.surcharge, sale.registrationFee, sale.section], [2_50_000, 0, 0, 1_00_000, 'Art. 41(e)/(eb)']);
  assert.match(sale.notes.join(' '), /unconfirmed/i);
  const famPoa = calc({ instrumentId: 'poa_property_sale', isFamilyRelation: true });
  assert.deepEqual([famPoa.stampDuty, famPoa.cess, famPoa.surcharge, famPoa.registrationFee, famPoa.section], [500, 0, 0, null, 'Art. 41(a)-(d), (h)']);
  assert.doesNotMatch(famPoa.notes.join(' '), /unconfirmed/i);
  const famPoaTen = calc({ instrumentId: 'poa_property_sale', isFamilyRelation: true, attorneys: 'six_to_ten' });
  assert.equal(famPoaTen.stampDuty, 1_000);
  assert.equal(calc({ instrumentId: 'poa_standard' }).stampDuty, 500);
  assert.equal(calc({ instrumentId: 'poa_standard', attorneys: 'up_to_5' }).stampDuty, 500);
  assert.equal(calc({ instrumentId: 'poa_standard', attorneys: 'six_to_ten' }).stampDuty, 1_000);
});

test('partition: non-agriculture 5,000 per share in urban areas and 3,000 elsewhere; agriculture 1,000 per share', () => {
  const p = (place: 'city' | 'town' | 'village', inUda = false) =>
    calc({ instrumentId: 'partition_non_agriculture', place, inUda, shareCount: 3 }).stampDuty;
  assert.equal(p('city'), 15_000);
  assert.equal(p('town'), 15_000);
  assert.equal(p('village', true), 15_000);
  assert.equal(p('village'), 9_000);
  const a = calc({ instrumentId: 'partition_agriculture', shareCount: 3 });
  assert.deepEqual([a.stampDuty, a.section], [3_000, 'Art. 39(b)']);
});

test('trust: with property 5% (Art. 54(iii)), without property 2,000 (Art. 54(i),(ii))', () => {
  const a = calc({ instrumentId: 'trust_with_property', propertyValue: 50 * L });
  assert.deepEqual([a.stampDuty, a.registrationFee, a.section], [2_50_000, 1_00_000, 'Art. 54(iii)']);
  const b = calc({ instrumentId: 'trust_no_property' });
  assert.deepEqual([b.stampDuty, b.section], [2_000, 'Art. 54(i),(ii)']);
});

test('will is nil with no article; cancellation of will 500 (Art. 14(c)); adoption 1,000 (Art. 3); affidavit 100 (Art. 4)', () => {
  const w = calc({ instrumentId: 'will_deed' });
  assert.deepEqual([w.stampDuty, w.isNilDuty, w.section], [0, true, 'No stamp duty']);
  const c = calc({ instrumentId: 'cancellation_of_will' });
  assert.deepEqual([c.stampDuty, c.section], [500, 'Art. 14(c)']);
  const a = calc({ instrumentId: 'adoption_deed' });
  assert.deepEqual([a.stampDuty, a.section], [1_000, 'Art. 3']);
  const f = calc({ instrumentId: 'affidavit' });
  assert.deepEqual([f.stampDuty, f.section, f.registrationFee, f.totalExcludesRegistrationFee], [100, 'Art. 4', 0, false]);
  assert.ok(f.breakdown.every((s) => !/ask the sub/i.test(s.value)));
  assert.ok(f.breakdown.some((s) => s.label === 'Registration fee' && s.value === 'Not applicable'));
});

test('registration fee: 2% for Article I instruments and Art. III(a)(i) JDA, not_applicable for affidavit, unconfirmed otherwise', () => {
  assert.equal(REGISTRATION_FEE_EFFECTIVE_DATE, '2025-08-31');
  const sure = ['sale_deed', 'exchange_deed', 'mortgage_with_possession', 'lease_long_term', 'poa_property_sale', 'trust_with_property'];
  for (const id of sure) assert.equal(getInstrumentById(id)?.registrationFee, 'two_percent', id);
  assert.equal(getInstrumentById('joint_development_agreement')?.registrationFee, 'two_percent_per_hundred');
  assert.equal(getInstrumentById('affidavit')?.registrationFee, 'not_applicable');
  const familyCapable = ['gift_deed', 'release_deed', 'settlement_deed'];
  for (const id of familyCapable) assert.equal(getInstrumentById(id)?.registrationFee, 'two_percent', id);
  const unsure = INSTRUMENTS.filter(
    (i) => !sure.includes(i.id) && !familyCapable.includes(i.id) && i.id !== 'joint_development_agreement' && i.id !== 'affidavit',
  );
  for (const i of unsure) assert.equal(i.registrationFee, 'unconfirmed', i.id);
});

test('registration fee is per 1,000 or part thereof', () => {
  assert.equal(calc({ instrumentId: 'sale_deed', propertyValue: 50 * L + 1, place: 'city' }).registrationFee, 1_00_020);
});

test('a result with no registration fee figure says so and the total excludes it', () => {
  const r = calc({ instrumentId: 'adoption_deed' });
  assert.equal(r.registrationFee, null);
  assert.equal(r.totalExcludesRegistrationFee, true);
  assert.match(r.registrationFeeNote, /ask the sub\u2011registrar before you register/i);
  assert.equal(r.totalPayable, 1_000);
  assert.equal(calc({ instrumentId: 'sale_deed', propertyValue: 50 * L, place: 'city' }).totalExcludesRegistrationFee, false);
});

test('no instrument offers an SC/ST rebate and no old article labels remain', () => {
  const bad = /^Art\. (5\(c\)|5\(d-a\)|31|33|35|40|43|48(?![A-Z])|55|58|61|64|17)/;
  for (const i of INSTRUMENTS) {
    assert.ok(!bad.test(i.section), `${i.id} ${i.section}`);
    assert.ok(!('scstRebateEligible' in i));
  }
});

test('validation asks for a place only when the answer changes the result', () => {
  const need = (input: StampDutyInput) => validateStampDutyInput(input, getInstrumentById(input.instrumentId)!);
  assert.equal(need({ instrumentId: 'sale_deed', propertyValue: 50 * L }).success, false);
  assert.equal(need({ instrumentId: 'release_deed', propertyValue: 50 * L, isFamilyRelation: false }).success, true);
  assert.equal(need({ instrumentId: 'release_deed', propertyValue: 50 * L, isFamilyRelation: true }).success, false);
  assert.equal(need({ instrumentId: 'gift_deed', propertyValue: 50 * L, place: 'city' }).success, false, 'family question is required');
  assert.equal(need({ instrumentId: 'agreement_to_sell_with_possession', propertyValue: 50 * L }).success, true);
  // Family fixed-duty deeds do not require propertyValue when isFamilyRelation is true
  assert.equal(need({ instrumentId: 'gift_deed', isFamilyRelation: true, place: 'city' }).success, true);
  assert.equal(need({ instrumentId: 'release_deed', isFamilyRelation: true, place: 'city', propertyValue: 0 }).success, true);
  assert.equal(need({ instrumentId: 'settlement_deed', isFamilyRelation: true, place: 'town', inBmrda: false }).success, true);
  assert.equal(need({ instrumentId: 'poa_property_sale', isFamilyRelation: true }).success, true);
  assert.equal(need({ instrumentId: 'poa_property_sale', isFamilyRelation: false }).success, false);
});

test('leases (Art. 30) state the fixed family duty of the second proviso', () => {
  // Art. 30(1) second proviso fixes Rs 5,000 / 3,000 / 1,000, which can exceed the ordinary duty (Karnataka Stamp Act, p. 73).
  const note = /pays a fixed duty instead \(Article 30\(1\), second proviso\)/;
  const short = calc({ instrumentId: 'lease_short_term', place: 'city', leaseTermYears: 5, annualRent: 1_20_000, premium: 0 });
  const long = calc({ instrumentId: 'lease_long_term', place: 'city', propertyValue: 50 * L, annualRent: 1_20_000, premium: 0 });
  assert.ok(short.notes.some((n) => note.test(n)));
  assert.ok(long.notes.some((n) => note.test(n)));
  const surrender = calc({ instrumentId: 'surrender_of_lease', place: 'city' });
  assert.ok(!surrender.notes.some((n) => note.test(n)));
});

test('yes/no and follow-up questions start unanswered and must be answered', () => {
  const need = (input: StampDutyInput) => validateStampDutyInput(input, getInstrumentById(input.instrumentId)!);
  const field = (input: StampDutyInput) => { const r = need(input); return r.success ? null : r.field; };
  assert.equal(field({ instrumentId: 'sale_deed', propertyValue: 50 * L, place: 'city' }), 'firstSale-yes');
  assert.equal(need({ instrumentId: 'sale_deed', propertyValue: 50 * L, place: 'city', isFirstSaleFlat: false }).success, true);
  assert.equal(field({ instrumentId: 'poa_standard' }), 'attorneys-up_to_5');
  assert.equal(need({ instrumentId: 'poa_standard', attorneys: 'up_to_5' }).success, true);
  assert.equal(field({ instrumentId: 'gift_deed', propertyValue: 50 * L, isFamilyRelation: true, place: 'town' }), 'bmrda-yes');
  assert.equal(need({ instrumentId: 'gift_deed', propertyValue: 50 * L, isFamilyRelation: true, place: 'town', inBmrda: false }).success, true);
  assert.equal(field({ instrumentId: 'partition_non_agriculture', shareCount: 2, place: 'village' }), 'uda-yes');
  assert.equal(need({ instrumentId: 'partition_non_agriculture', shareCount: 2, place: 'village', inUda: true }).success, true);
});

test('labels: surcharge names the place in full, the lease result lists its inputs, one article line for a general power of attorney', () => {
  const sale = calc({ instrumentId: 'sale_deed', propertyValue: 50 * L, place: 'city', isFirstSaleFlat: false });
  const gift = calc({ instrumentId: 'gift_deed', propertyValue: 50 * L, place: 'village', isFamilyRelation: false });
  assert.ok(gift.breakdown.some((s) => s.label.includes('Village or gram panchayat')), 'surcharge label is capitalised');
  assert.ok(sale.breakdown.every((s) => !/greater bengaluru/.test(s.label)));
  const lease = calc({ instrumentId: 'lease_short_term', place: 'city', leaseTermYears: 1, leaseUse: 'residential', annualRent: 1_20_000, premium: 30_000 });
  const labels = lease.breakdown.map((s) => s.label);
  assert.deepEqual(labels.slice(0, 5), ['Lease term', 'Use of the property', 'Average annual rent', 'Premium, fine, advance and deposit', 'Rent plus premium (the amount duty is charged on)']);
  assert.equal(lease.breakdown[0].value, '1 year');
  const poa = calc({ instrumentId: 'poa_standard' });
  assert.equal(poa.section, 'Art. 41(a)-(d), (h)');
  assert.equal(poa.sectionNote, undefined);
  assert.equal(calc({ instrumentId: 'gift_deed', isFamilyRelation: true, place: 'city', inBmrda: false }).section, 'Art. 28(b)');
  assert.equal(gift.section, 'Art. 28(a)');
});
