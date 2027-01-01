import { getDb } from '@voyzu/toolkit/db';
import { InputValidationError, NotFoundError } from '@voyzu/toolkit/errors';
import { AuditRepo } from '../db/audit.repo';
import { validateAuditQuery } from './audit.validator';
import type { AuditQueryDto } from '../../audit.contracts';

// Only called from admin-protected page and HTTP routes.
const repo = () => new AuditRepo(getDb());
export async function listAuditEvents(query: AuditQueryDto = {}) { return repo().list(validateAuditQuery(query)); }
export async function countAuditEvents(query: AuditQueryDto = {}) { return {count: await repo().count(validateAuditQuery(query))}; }
export async function exportAuditEvents(query: AuditQueryDto = {}) { return repo().export(validateAuditQuery(query)); }
export async function getAuditEvent(id: string) {
  if(!/^[0-9]+$/.test(id) || BigInt(id)>2147483647n) throw new InputValidationError('Invalid audit event ID.');
  const event = await repo().get(id);
  if(!event) throw new NotFoundError('Audit event not found.');
  return event;
}
