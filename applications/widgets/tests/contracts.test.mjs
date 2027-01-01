import test from 'node:test';
import assert from 'node:assert/strict';
import { validatePageRouting } from '@voyzu/runtime/contracts/page-routing';
import { registerHttpApis } from '@voyzu/runtime/composition/http-api';
import { resolveHttpApiContracts } from '@voyzu/runtime/composition/resolve-http-api';
import application from '../application.ts';

test('0.2 page and HTTP contracts register and external documentation covers every endpoint', () => {
  validatePageRouting('@voyzu/widgets', application.pageRouting);
  const registrations = registerHttpApis('@voyzu/widgets', application);
  assert.equal(registrations.length, 2);
  const resolved = resolveHttpApiContracts(registrations);
  assert.equal(resolved.routes.size, 38);
  assert.equal(resolved.membership.size, 18);
  assert.ok([...resolved.routes.values()].every(route => route.access === 'authenticated'));
  assert.ok([...resolved.routes.values()].some(route => route.path === '/app/widgets/batches'));
});
