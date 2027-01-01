import type { ApplicationScript } from '@voyzu/runtime/contracts/scripts';
import { getDb, getPool } from '@voyzu/toolkit/db';
import { auditTriggerReport } from '../modules/audit/server/db/triggers';
export const run: ApplicationScript['run'] = async () => {
  try { console.table(await auditTriggerReport(getDb())); }
  finally { await getPool().end(); }
};
