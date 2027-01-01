import { InputValidationError, NotFoundError } from "@voyzu/toolkit/errors";
import type { DbExecutor } from "@voyzu/toolkit/db";
import type { Filter, ListOptions } from "@voyzu/toolkit/params";

import type {
  WidgetRow,
  InsertWidgetRow,
  PatchWidgetRow,
  UpdateWidgetRow,
} from "./widget.row.types";

const SELECT_SQL = `SELECT widget.* FROM "Widgets" widget`;

const FILTER_COLUMNS = new Set(["code", "name", "description", "colour", "price", "status"]);
const FILTER_OPERATORS = new Set(["=", "!=", "<", "<=", ">", ">=", "IN", "NOT IN", "LIKE", "ILIKE", "BETWEEN", "IS NULL", "IS NOT NULL"]);
const MUTABLE_COLUMNS = new Set([
  "name",
  "description",
  "colour",
  "price",
  "status",
]);

function normalizeRow(row: Record<string, unknown>): WidgetRow {
  return {
    ...row,
    id: Number(row.id),
    price: row.price == null ? null : Number(row.price),
  } as WidgetRow;
}

function orderAndPage(params: unknown[], options?: ListOptions): string {
  const requestedOrder = options?.orderBy?.[0];
  const field = requestedOrder && FILTER_COLUMNS.has(requestedOrder.field)
    ? requestedOrder.field
    : "code";
  const direction = requestedOrder?.direction === "DESC" ? "DESC" : "ASC";
  let sql = ` ORDER BY ${field} ${direction}`;
  const limit = options?.limit ?? options?.pagination?.pageSize;
  const offset = options?.offset ?? (
    options?.pagination
      ? (options.pagination.page - 1) * options.pagination.pageSize
      : undefined
  );
  if (limit !== undefined) {
    params.push(limit);
    sql += ` LIMIT $${params.length}`;
  }
  if (offset !== undefined) {
    params.push(offset);
    sql += ` OFFSET $${params.length}`;
  }
  return sql;
}

export class WidgetRepo {
  constructor(private readonly db: DbExecutor) {}

  async insert(row: InsertWidgetRow): Promise<WidgetRow> {
    const entries = Object.entries(row).filter(([, value]) => value !== undefined);
    const columns = entries.map(([column]) => column);
    const values = entries.map(([, value]) => value);
    const placeholders = values.map((_, index) => `$${index + 1}`).join(", ");
    const { rows } = await this.db.mutate(
      `WITH inserted AS (
         INSERT INTO "Widgets" (${columns.join(", ")})
         VALUES (${placeholders})
         RETURNING *
       )
       SELECT * FROM inserted`,
      values,
    );
    return normalizeRow(rows[0]);
  }

  async get(code: string): Promise<WidgetRow | null> {
    const { rows } = await this.db.query(
      `${SELECT_SQL}
       WHERE widget.code = $1 AND widget.status != 'DELETED'`,
      [code.trim().toUpperCase()],
    );
    return rows[0] ? normalizeRow(rows[0]) : null;
  }

  async list(options?: ListOptions): Promise<WidgetRow[]> {
    const params: unknown[] = [];
    const { rows } = await this.db.query(
      `${SELECT_SQL}
       WHERE widget.status != 'DELETED'${orderAndPage(params, options)}`,
      params,
    );
    return rows.map(normalizeRow);
  }

  async filter(filters: Filter[], options?: ListOptions): Promise<WidgetRow[]> {
    const params: unknown[] = [];
    const clauses = filters.map((filter) => {
      if (!FILTER_COLUMNS.has(filter.field)) throw new InputValidationError(`Unsupported filter field ${filter.field}`);
      if (!FILTER_OPERATORS.has(filter.operator)) throw new InputValidationError(`Unsupported filter operator ${filter.operator}`);
      const column = `widget.${filter.field}`;
      switch (filter.operator) {
        case "IS NULL":
        case "IS NOT NULL":
          return `${column} ${filter.operator}`;
        case "IN":
        case "NOT IN": {
          if (!Array.isArray(filter.value)) {
            throw new InputValidationError(`${filter.operator} requires an array value`);
          }
          params.push(filter.value.map(String));
          return filter.operator === "IN"
            ? `${column}::text = ANY($${params.length}::text[])`
            : `${column}::text != ALL($${params.length}::text[])`;
        }
        case "BETWEEN": {
          if (!Array.isArray(filter.value) || filter.value.length !== 2) {
            throw new InputValidationError("BETWEEN requires exactly two values");
          }
          params.push(filter.value[0], filter.value[1]);
          return `${column} BETWEEN $${params.length - 1} AND $${params.length}`;
        }
        default:
          if (filter.value === undefined || Array.isArray(filter.value)) {
            throw new InputValidationError(`${filter.operator} requires one scalar value`);
          }
          params.push(filter.value);
          return `${column} ${filter.operator} $${params.length}`;
      }
    });
    const where = [
      "widget.status != 'DELETED'",
      ...clauses,
    ].join(" AND ");
    const { rows } = await this.db.query(
      `${SELECT_SQL} WHERE ${where}${orderAndPage(params, options)}`,
      params,
    );
    return rows.map(normalizeRow);
  }

  async search(phrase: string, options?: ListOptions): Promise<WidgetRow[]> {
    const params: unknown[] = [`%${phrase.trim()}%`];
    const { rows } = await this.db.query(
      `${SELECT_SQL}
       WHERE widget.status != 'DELETED'
         AND (
           widget.code ILIKE $1 OR widget.name ILIKE $1 OR
           widget.description ILIKE $1 OR widget.colour ILIKE $1
         )${orderAndPage(params, options)}`,
      params,
    );
    return rows.map(normalizeRow);
  }

  async update(code: string, row: UpdateWidgetRow): Promise<WidgetRow> {
    return this.patch(code, row);
  }

  async patch(code: string, row: PatchWidgetRow): Promise<WidgetRow> {
    const entries = Object.entries(row).filter(([, value]) => value !== undefined);
    if (!entries.length) {
      const current = await this.get(code);
      if (!current) throw new NotFoundError(`Widget ${code} not found`);
      return current;
    }
    const values: unknown[] = [];
    const sets = entries.map(([column, value]) => {
      if (!MUTABLE_COLUMNS.has(column)) throw new InputValidationError(`Unsupported mutable column ${column}`);
      values.push(value);
      return `${column} = $${values.length}`;
    });
    values.push(code.trim().toUpperCase());
    const { rows } = await this.db.mutate(
      `WITH updated AS (
         UPDATE "Widgets" SET ${sets.join(", ")}
          WHERE code = $${values.length} AND status != 'DELETED'
          RETURNING *
       )
       SELECT * FROM updated`,
      values,
    );
    if (!rows[0]) throw new NotFoundError(`Widget ${code} not found`);
    return normalizeRow(rows[0]);
  }

  async batchGet(codes: string[], lock = false): Promise<WidgetRow[]> {
    if (!codes.length) return [];
    const { rows } = await this.db.query(
      `${SELECT_SQL}
       WHERE widget.code = ANY($1::text[]) AND widget.status != 'DELETED'
       ORDER BY widget.code${lock ? " FOR UPDATE OF widget" : ""}`,
      [codes],
    );
    return rows.map(normalizeRow);
  }

  async delete(codes: string[]): Promise<void> {
    await this.db.mutate(
      'DELETE FROM "Widgets" WHERE code = ANY($1::text[])',
      [codes],
    );
  }
}
