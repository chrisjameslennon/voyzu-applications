import type { ApplicationUninstallContext } from '@voyzu/runtime/contracts/application';
import { database, tables } from './database';

export async function uninstall(context: ApplicationUninstallContext) {
  if (!context.purge) return;
  const client = database();
  await client.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [context.name]);
    await client.query('DROP TABLE IF EXISTS ' + tables.join(', '));
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { await client.end(); }
}
