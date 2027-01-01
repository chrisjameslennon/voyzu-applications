import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { getDb, getPool } from '@voyzu/toolkit/db';
import type { ApplicationInstallContext, ApplicationUninstallContext } from '@voyzu/runtime/contracts/application';
import { ensureAuditTriggers, removeAuditTriggers } from '../modules/audit/server/db/triggers';

export async function install(context: ApplicationInstallContext) {
  if (!context.dataModelsDirectory) throw new Error('Compile the Audit data model before installation.');
  const sql = await readFile(path.join(context.dataModelsDirectory.generatedPath, 'merged', 'merged.sql'), 'utf8');
  const triggerSql = await readFile(new URL('./audit.sql', import.meta.url), 'utf8');
  try {
    await getDb().transaction(async tx => {
      await tx.query("SELECT pg_advisory_xact_lock(hashtext('@voyzu/audit'))");
      const { rows } = await tx.query(`SELECT to_regclass('public."Audit"') AS relation`);
      if (!rows[0].relation) await tx.query(sql);
      else {
        const { rows: columns } = await tx.query(`SELECT column_name FROM information_schema.columns
          WHERE table_schema = 'public' AND table_name = 'Audit'`);
        if (columns.some(row => row.column_name === 'workspace_id')) throw new Error('Commerce owns the existing Audit table. Use a separate database or migrate explicitly.');
      }
      await tx.query(triggerSql);
      console.table(await ensureAuditTriggers(tx));
    });
  } finally { await getPool().end(); }
}
export async function uninstall(context: ApplicationUninstallContext) {
  try {
    await getDb().transaction(async tx => {
      await tx.query("SELECT pg_advisory_xact_lock(hashtext('@voyzu/audit'))");
      await removeAuditTriggers(tx);
      await tx.query('DROP FUNCTION IF EXISTS public.voyzu_audit_capture()');
      if (context.purge) await tx.query('DROP TABLE IF EXISTS public."Audit"');
    });
  } finally { await getPool().end(); }
}
