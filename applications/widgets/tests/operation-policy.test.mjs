import test from 'node:test';
import assert from 'node:assert/strict';
import { Activate, Deactivate, Delete, Save } from '../modules/widgets/domain/operation-policy.ts';
import { validateCreate, validatePatch, validateUpdate } from '../modules/widgets/server/lib/widget.validator.ts';

test('lifecycle policies allow repeated transitions and protect active widgets', () => {
  const active = { code: 'TEST', status: 'ACTIVE', price: 10 };
  const inactive = { ...active, status: 'INACTIVE' };
  assert.deepEqual(Activate(active), []);
  assert.deepEqual(Activate(inactive), []);
  assert.deepEqual(Deactivate(inactive), []);
  assert.deepEqual(Deactivate(active), []);
  assert.equal(Delete(active)[0].code, 'WIDGET_ACTIVE');
  assert.deepEqual(Delete(inactive), []);
  for (const price of [undefined, null, 0, -1, Infinity, NaN]) {
    assert.equal(Activate({ ...inactive, price })[0].code, 'PRICE_REQUIRED');
    assert.equal(Save({ ...active, price })[0].code, 'PRICE_REQUIRED');
    if (typeof price === 'number' && Number.isFinite(price)) {
      assert.deepEqual(Save({ ...inactive, price }), []);
    } else {
      assert.equal(Save({ ...inactive, price })[0].code, 'PRICE_REQUIRED');
    }
  }
  assert.deepEqual(Save(active), []);
});
test('code, required fields and partial updates are validated', () => {
  assert.deepEqual(validateCreate({ code: 'WIDGET_RED', name: 'Red Widget', colour: 'Red', price: 12.5 }), []);
  assert.ok(validateCreate({ code: 'lowercase', name: '' }).length > 0);
  assert.ok(validateCreate({ code: 'WIDGET_RED', name: 'Red Widget' }).length > 0);
  assert.ok(validateUpdate({ name: 'Red Widget' }).length > 0);
  assert.deepEqual(validateUpdate({ name: 'Red Widget', price: 12.5 }), []);
  assert.deepEqual(validatePatch({ name: 'Updated name' }), []);
  assert.deepEqual(validatePatch({ description: 'Updated description', colour: null, price: 3.125 }), []);
  assert.ok(validatePatch({ name: ' ' }).length > 0);
});
