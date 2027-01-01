import pg from 'pg';

export const tables = ['"Widgets"'];
export function database() {
  if (!process.env.VOYZU_DATABASE_URL) throw new Error('VOYZU_DATABASE_URL is required.');
  return new pg.Client({ connectionString: process.env.VOYZU_DATABASE_URL });
}
