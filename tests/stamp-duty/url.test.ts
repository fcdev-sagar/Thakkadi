import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inputFromParams, paramsFromInput } from '../../src/lib/stamp-duty/utils/url';
import { stampDutyParamsSchema } from '../../src/lib/url-params/schemas';

test('shared links round-trip through the URL', () => {
  const input = { instrumentId: 'gift_deed', propertyValue: 50_00_000, place: 'town' as const, inBmrda: true, isFamilyRelation: true };
  const params = { i: 'gift_deed', ...paramsFromInput(input) };
  const back = inputFromParams(stampDutyParamsSchema.parse(params));
  assert.deepEqual(back.place, 'town');
  assert.equal(back.inBmrda, true);
  assert.equal(back.isFamilyRelation, true);
  assert.equal(back.propertyValue, 50_00_000);
});

test('links made before the rebuild still open: bbmp is a city, rural is a village, bmrda is a town inside BMRDA', () => {
  const old = (loc: string) => inputFromParams(stampDutyParamsSchema.parse({ i: 'sale_deed', pv: '5000000', loc, scst: '1', fp: '1' }));
  assert.equal(old('bbmp').place, 'city');
  assert.equal(old('rural').place, 'village');
  assert.equal(old('municipal').place, 'town');
  assert.deepEqual([old('bmrda').place, old('bmrda').inBmrda], ['town', true]);
});

test('old links with no answer for the follow-up questions still open: a missing answer means no', () => {
  const old = inputFromParams(stampDutyParamsSchema.parse({ i: 'sale_deed', pv: '5000000', loc: 'town' }));
  assert.equal(old.isFirstSaleFlat, false);
  assert.equal(old.inBmrda, false);
  assert.equal(old.inUda, false);
  assert.equal(old.attorneys, 'up_to_5');
});
