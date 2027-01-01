/**
 * Exact PostgreSQL table names in the public schema that must not be audited.
 * Review every table for sensitive or infrastructure data before enabling Audit.
 * Keep Audit excluded to prevent recursive audit capture.
 */
export const excludedTables: readonly string[] = [
  'Audit',
];
