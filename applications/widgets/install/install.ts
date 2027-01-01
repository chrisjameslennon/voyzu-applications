import path from 'node:path';
import { readFile } from 'node:fs/promises';
import type { ApplicationInstallContext } from '@voyzu/runtime/contracts/application';

import { database, tables } from './database';

export async function install(context: ApplicationInstallContext) {
  if (!context.dataModelsDirectory) throw new Error('Compile the Widgets data model before installation.');
  const sql = await readFile(path.join(context.dataModelsDirectory.generatedPath, 'merged', 'merged.sql'), 'utf8');
  const client = database();
  await client.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [context.name]);
    const existing = await client.query('SELECT to_regclass(name) AS relation FROM unnest($1::text[]) AS name', [tables]);
    const count = existing.rows.filter(row => row.relation !== null).length;
    if (count && count !== tables.length) throw new Error('Widgets schema is incomplete. Apply a migration before reinstalling.');
    if (!count) await client.query(sql);
    await client.query(`SELECT set_config('voyzu.app_name', $1, true),
      set_config('voyzu.actor_type', 'SYSTEM', true),
      set_config('voyzu.user_id', '', true),
      set_config('voyzu.user_code', '', true),
      set_config('voyzu.user_name', '', true),
      set_config('voyzu.mutation_id', gen_random_uuid()::text, true)`, [context.name]);
    for (const file of ['seed-widgets.sql']) {
      await client.query(await readFile(new URL('./' + file, import.meta.url), 'utf8'));
    }
    await client.query('COMMIT');
    console.log('Widgets schema and sample data installed; existing records preserved.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally { await client.end(); }
}
