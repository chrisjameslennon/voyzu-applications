# Widgets

A self-contained example application for Voyzu 0.2.

## Installation

From the project root, configure `VOYZU_DATABASE_URL` (for example in `host/.env.local`), then run:

```sh
voyzu install @voyzu/widgets
npm run dev
```

Use an authenticating application that provides a signed-in user. The kitchen-sink profile's development identity works with this application. Open **Widgets** in the primary navigation or go to `/widgets`. The install command compiles the CDL model, creates the Widgets table, adds sample widgets, and composes the current project. Reinstallation preserves existing records. No Commerce application or Users table is required.

Widgets is enabled in the kitchen-sink profile. Other profiles can include `{"entry":"./applications/widgets/application.ts"}`.

## Features

- List, detail, create, update, search, filter, activate, deactivate and delete.
- Atomic batch API operations and external API documentation.
- Session-authenticated browser API under `/api/app/widgets`; authenticated external API under `/api/widgets`.
- All Widgets report with separate printable HTML, inline PDF viewer and PDF download actions.
- CDL model under `data-models/`. Sample widgets are seeded during installation.

The application uses the current authentication contract rather than the old organization role system. All its page and API routes require authentication.

The single `Widgets` entity contains an auto-generated `id`, unique `code`, required `name`, optional `description`, optional `colour`, optional numeric `price` and Active/Inactive `status`. Price uses CDL `Double`, PostgreSQL `FLOAT8` and TypeBox `Type.Number`.

API schemas derive from the generated TypeBox contracts. Create excludes the generated identity; update excludes the immutable code; status uses dedicated activation endpoints. Read responses require identity, code, name and status. TypeScript DTO aliases are inferred from these schemas, with no separately maintained field interfaces.

Normal uninstall preserves data; `voyzu uninstall @voyzu/widgets --purge` deletes the Widgets table.

## Lifecycle rules

Widgets are created active and require a positive price while active. Deactivate a widget before removing its price or deleting it. Repeated activation or deactivation succeeds without changing records already in the requested state. These rules apply to both individual and batch operations.

## Tests

After installing the project's dependencies, run `npm test --workspace @voyzu/widgets` for contract and business-rule tests. These do not require a database. Database-backed operations require PostgreSQL and a completed installation.
