import type { ApplicationScript } from '@voyzu/runtime/contracts/scripts';
import { getDb, getPool } from '@voyzu/toolkit/db';
import { ensureAuditTriggers } from '../modules/audit/server/db/triggers';
export const run: ApplicationScript['run'] = async () => {
  try { console.table(await ensureAuditTriggers(getDb())); }
  finally { await getPool().end(); }
};
