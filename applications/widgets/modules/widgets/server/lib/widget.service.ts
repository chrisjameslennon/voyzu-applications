import { getDb } from "@voyzu/toolkit/db";
import {
  BusinessRuleError,
  ConflictError,
  DatabaseError,
  InputValidationError,
  NotFoundError,
} from "@voyzu/toolkit/errors";
import type { Filter, ListOptions } from "@voyzu/toolkit/params";
import type { WidgetStatus } from "../../../../data-models/.generated/widgets/widgets";

import type {
  WidgetBatchPatchRequestDto,
  WidgetBatchUpdateRequestDto,
  WidgetCreateRequestDto,
  WidgetPatchRequestDto,
  WidgetResponseDto,
  WidgetUpdateRequestDto,
} from "../../widget.data-contracts";
import { Activate, Deactivate, Delete, Save } from "../../domain/operation-policy";
import { WidgetRepo } from "../db/widget.repo";
import type { WidgetRow, PatchWidgetRow } from "../db/widget.row.types";
import { toDto, toInsertRow, toPatchRow, toUpdateRow } from "./widget.mapper";
import {
  validateCreate,
  validatePatch,
  validateResponse,
  validateUpdate,
} from "./widget.validator";

function normalizeCode(value: string): string {
  return value.trim().toUpperCase();
}

function normalizeCodes(values: string[]): string[] {
  return [...new Set(values.map(normalizeCode).filter(Boolean))];
}

function validateCodes(codes: string[]): string[] {
  const normalized = normalizeCodes(codes);
  if (!normalized.length) throw new InputValidationError("At least one widget code is required");
  return normalized;
}

function throwIfBlocked(blockers: Array<{ message: string }>): void {
  if (blockers.length) {
    throw new BusinessRuleError(blockers.map(({ message }) => message).join("; "));
  }
}

async function checkedDto(row: WidgetRow): Promise<WidgetResponseDto> {
  const dto = toDto(row);
  const errors = validateResponse(dto);
  if (errors.length) throw new DatabaseError(`Invalid widget response (${row.code}): ${errors.join("; ")}`);
  return dto;
}

function checkedDtos(rows: WidgetRow[]): Promise<WidgetResponseDto[]> {
  return Promise.all(rows.map(checkedDto));
}


function translateDuplicate(error: unknown): never {
  if (error instanceof Error && (/\[23505\]|duplicate key value/i.test(error.message))) {
    throw new ConflictError("An widget with this code already exists");
  }
  throw error;
}


export async function createWidget(
  input: WidgetCreateRequestDto,
): Promise<WidgetResponseDto> {
  const errors = validateCreate(input);
  if (errors.length) throw new InputValidationError(errors.join("; "));
  const data = toInsertRow(input);
  throwIfBlocked(Save({ ...data, status: "ACTIVE" }));
  const repo = new WidgetRepo(getDb());
  try {
    const row = await repo.insert(data);
    return checkedDto(row);
  } catch (error) {
    return translateDuplicate(error);
  }
}

export async function getWidget(code: string): Promise<WidgetResponseDto | null> {
  const row = await new WidgetRepo(getDb()).get(normalizeCode(code));
  return row ? checkedDto(row) : null;
}

export async function listWidgets(options?: ListOptions): Promise<WidgetResponseDto[]> {
  return checkedDtos(await new WidgetRepo(getDb()).list(options));
}

export async function filterWidgets(
  filters: Filter[],
  options?: ListOptions,
): Promise<WidgetResponseDto[]> {
  return checkedDtos(await new WidgetRepo(getDb()).filter(filters, options));
}

export async function searchWidgets(
  phrase: string,
  options?: ListOptions,
): Promise<WidgetResponseDto[]> {
  if (!phrase.trim()) throw new InputValidationError("Search text is required");
  return checkedDtos(await new WidgetRepo(getDb()).search(phrase, options));
}

export async function updateWidget(
  code: string,
  input: WidgetUpdateRequestDto,
): Promise<WidgetResponseDto> {
  const errors = validateUpdate(input);
  if (errors.length) throw new InputValidationError(errors.join("; "));
  return getDb().transaction(async (client) => {
    const repo = new WidgetRepo(client);
    return checkedDto(await saveChanges(repo, normalizeCode(code), toUpdateRow(input)));
  });
}

export async function patchWidget(
  code: string,
  input: WidgetPatchRequestDto,
): Promise<WidgetResponseDto> {
  const errors = validatePatch(input);
  if (errors.length) throw new InputValidationError(errors.join("; "));
  return getDb().transaction(async (client) => {
    const repo = new WidgetRepo(client);
    return checkedDto(await saveChanges(repo, normalizeCode(code), toPatchRow(input)));
  });
}

export async function batchCreateWidgets(
  inputs: WidgetCreateRequestDto[],
): Promise<WidgetResponseDto[]> {
  if (!inputs.length) throw new InputValidationError("At least one widget is required");
  for (const input of inputs) {
    const errors = validateCreate(input);
    if (errors.length) throw new InputValidationError(errors.join("; "));
  }
  try {
    return await getDb().transaction(async (client) => {
      const repo = new WidgetRepo(client);
      const rows: WidgetRow[] = [];
      for (const input of inputs) {
        const data = toInsertRow(input);
        throwIfBlocked(Save({ ...data, status: "ACTIVE" }));
        rows.push(await repo.insert(data));
      }
      return checkedDtos(rows);
    });
  } catch (error) {
    return translateDuplicate(error);
  }
}

export async function batchGetWidgets(codes: string[]): Promise<WidgetResponseDto[]> {
  return checkedDtos(await new WidgetRepo(getDb()).batchGet(validateCodes(codes)));
}

export async function batchUpdateWidgets(
  inputs: WidgetBatchUpdateRequestDto[],
): Promise<WidgetResponseDto[]> {
  if (!inputs.length) throw new InputValidationError("At least one widget is required");
  return getDb().transaction(async (client) => {
    const repo = new WidgetRepo(client);
    const rows: WidgetRow[] = [];
    for (const input of inputs) {
      const { code, ...update } = input;
      const errors = validateUpdate(update);
      if (errors.length) throw new InputValidationError(errors.join("; "));
      rows.push(await saveChanges(repo, normalizeCode(code), toUpdateRow(update)));
    }
    return checkedDtos(rows);
  });
}

export async function batchPatchWidgets(
  inputs: WidgetBatchPatchRequestDto[],
): Promise<WidgetResponseDto[]> {
  if (!inputs.length) throw new InputValidationError("At least one widget is required");
  return getDb().transaction(async (client) => {
    const repo = new WidgetRepo(client);
    const rows: WidgetRow[] = [];
    for (const input of inputs) {
      const { code, ...patch } = input;
      const errors = validatePatch(patch);
      if (errors.length) throw new InputValidationError(errors.join("; "));
      rows.push(await saveChanges(repo, normalizeCode(code), toPatchRow(patch)));
    }
    return checkedDtos(rows);
  });
}

async function requireRows(repo: WidgetRepo, codes: string[]): Promise<WidgetRow[]> {
  const rows = await repo.batchGet(codes, true);
  const found = new Set(rows.map(({ code }) => code));
  const missing = codes.filter((code) => !found.has(code));
  if (missing.length) throw new NotFoundError(`Widget ${missing.join(", ")} was not found`);
  return rows;
}

async function saveChanges(repo: WidgetRepo, code: string, changes: PatchWidgetRow): Promise<WidgetRow> {
  const [current] = await requireRows(repo, [code]);
  throwIfBlocked(Save({ ...current, ...changes }));
  return repo.patch(code, changes);
}

export async function deleteWidget(code: string): Promise<void> {
  return batchDeleteWidgets([code]);
}

export async function batchDeleteWidgets(codes: string[]): Promise<void> {
  const normalized = validateCodes(codes);
  await getDb().transaction(async (client) => {
    const repo = new WidgetRepo(client);
    const rows = await requireRows(repo, normalized);
    rows.forEach((row) => throwIfBlocked(Delete(row)));
    await repo.delete(normalized);
  });
}

export async function activateWidget(code: string): Promise<WidgetResponseDto> {
  return (await transitionWidgetStatus([code], "ACTIVE"))[0];
}

export async function deactivateWidget(code: string): Promise<WidgetResponseDto> {
  return (await transitionWidgetStatus([code], "INACTIVE"))[0];
}

export async function activateWidgets(codes: string[]): Promise<WidgetResponseDto[]> {
  return transitionWidgetStatus(codes, "ACTIVE");
}

export async function deactivateWidgets(codes: string[]): Promise<WidgetResponseDto[]> {
  return transitionWidgetStatus(codes, "INACTIVE");
}

async function transitionWidgetStatus(
  codes: string[],
  status: WidgetStatus,
): Promise<WidgetResponseDto[]> {
  const normalized = validateCodes(codes);
  return getDb().transaction(async (client) => {
    const repo = new WidgetRepo(client);
    const rows = await requireRows(repo, normalized);
    rows.forEach((row) => throwIfBlocked(status === "ACTIVE" ? Activate(row) : Deactivate(row)));
    const updated: WidgetRow[] = [];
    for (const row of rows) {
      updated.push(row.status === status ? row : await repo.patch(row.code, { status }));
    }
    return checkedDtos(updated);
  });
}
