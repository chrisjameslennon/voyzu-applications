# Audit

Optional, administrator-only database mutation history across applications. The single self-contained CDL model stores JSON field deltas, actor snapshots, application and entity identifiers, and mutation IDs. No foreign keys or business-table audit columns are required.

Toolkit supplies transaction-local mutation context. The AFTER row trigger records inserts, actual updates and deletes in the same transaction. Unattributed SQL changes use SYSTEM and have no application identity; each such row receives a fallback UUID unless a mutation ID was supplied. Capture starts at installation and does not reconstruct earlier changes.

Install after business tables are created and after reviewing exclusions. Installation compiles and applies the CDL schema and attaches triggers to eligible ordinary public-schema tables. Run the application scripts after adding new tables or changing exclusions:

- `voyzu run-script @voyzu/audit ensure-audit-triggers` — apply exclusions, attach missing triggers and repair outdated definitions.
- `voyzu run-script @voyzu/audit audit-trigger-report` — read-only coverage report.

### Table exclusions

Edit `applications/audit/config.ts` to list the exact names of tables to exclude. By default only `Audit` is excluded, and it must remain excluded to prevent recursion. Developers must manually review their database tables before installation and whenever tables are added. Sessions, sensitive and infrastructure tables are not automatically excluded; add them to the configuration as appropriate. Use Trigger Coverage or the read-only `audit-trigger-report` script to review the current inventory, then run `ensure-audit-triggers` to apply changes. Excluded tables have the Voyzu trigger removed; other triggers are not managed by Audit. Extension-owned and partitioned tables are outside automatic discovery.

Top-level fields with common secret-like names are redacted; explicitly exclude tables containing sensitive data that this heuristic cannot identify, including nested JSON secrets. Excluding a table prevents future capture once the triggers are reconciled; it does not delete existing audit records.

Settings → Audit Log and Trigger Coverage require ADMIN, as do read-only internal and external HTTP APIs. Uninstall removes this application's triggers and function; purge also drops its audit history. Commerce's existing audit implementation is not migrated and must not be installed into the same database as standalone Audit.
