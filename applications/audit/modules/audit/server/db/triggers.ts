import type { DbExecutor } from '@voyzu/toolkit/db';
import { excludedTables } from '../../../../config';

const excluded = new Set(excludedTables);
if (!excluded.has('Audit')) throw new Error('Audit must remain excluded in applications/audit/config.ts.');
const triggerName = 'voyzu_audit_row';
const quote = (value: string) => '"' + value.replaceAll('"', '""') + '"';
export type TriggerStatus = 'Active' | 'Not present' | 'Outdated' | 'Excluded';
export interface TriggerReportRow {
  table: string;
  status: TriggerStatus;
}

export async function auditTriggerReport(db: DbExecutor): Promise<TriggerReportRow[]> {
  const { rows } = await db.query(`SELECT c.relname AS name,
    t.oid IS NOT NULL AS present,
    COALESCE(t.tgfoid = to_regprocedure('public.voyzu_audit_capture()')
      AND t.tgtype = 29 AND t.tgenabled = 'O' AND t.tgqual IS NULL AND t.tgnargs = 0
      AND t.tgattr::text = '', false) AS active
    FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    LEFT JOIN pg_trigger t ON t.tgrelid = c.oid AND t.tgname = 'voyzu_audit_row'
    WHERE n.nspname = 'public' AND c.relkind = 'r' AND NOT c.relispartition
    AND NOT EXISTS (SELECT 1 FROM pg_depend d WHERE d.classid = 'pg_class'::regclass AND d.objid = c.oid AND d.deptype = 'e')
    ORDER BY c.relname`);
  return rows.map(row => ({
    table: String(row.name),
    status: excluded.has(String(row.name)) ? 'Excluded' :
      row.active ? 'Active' : row.present ? 'Outdated' : 'Not present',
  }));
}

export async function ensureAuditTriggers(db: DbExecutor): Promise<TriggerReportRow[]> {
  return db.transaction(async tx => {
    await tx.query("SELECT pg_advisory_xact_lock(hashtext('@voyzu/audit'))");
    for (const row of await auditTriggerReport(tx)) {
      const table = 'public.' + quote(row.table);
      if (row.status === 'Active') continue;
      if (row.status === 'Excluded' || row.status === 'Outdated') {
        await tx.query('DROP TRIGGER IF EXISTS ' + triggerName + ' ON ' + table);
      }
      if (row.status === 'Not present' || row.status === 'Outdated') {
        await tx.query('CREATE TRIGGER ' + triggerName + ' AFTER INSERT OR UPDATE OR DELETE ON ' +
          table + ' FOR EACH ROW EXECUTE FUNCTION public.voyzu_audit_capture()');
      }
    }
    return auditTriggerReport(tx);
  });
}

export async function removeAuditTriggers(db: DbExecutor): Promise<void> {
  const { rows } = await db.query(`SELECT n.nspname AS schema, c.relname AS name
    FROM pg_trigger t JOIN pg_class c ON c.oid = t.tgrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE NOT t.tgisinternal AND t.tgname = 'voyzu_audit_row'
    AND t.tgfoid = to_regprocedure('public.voyzu_audit_capture()')`);
  for (const row of rows) await db.query('DROP TRIGGER voyzu_audit_row ON ' + quote(String(row.schema)) + '.' + quote(String(row.name)));
}
