import type { WidgetCreateRequestDto, WidgetUpdateRequestDto, WidgetPatchRequestDto, WidgetResponseDto } from '../../widget.data-contracts';
import type { WidgetRow, InsertWidgetRow, UpdateWidgetRow, PatchWidgetRow } from '../db/widget.row.types';

export function toInsertRow(input: WidgetCreateRequestDto): InsertWidgetRow {
  return { ...toUpdateRow(input), code: input.code.trim().toUpperCase() };
}
export function toUpdateRow(input: WidgetUpdateRequestDto): UpdateWidgetRow {
  return { name: input.name.trim(), description: input.description?.trim() || null, colour: input.colour?.trim() || null, price: input.price ?? null };
}
export function toPatchRow(input: WidgetPatchRequestDto): PatchWidgetRow {
  return {
    ...(input.name !== undefined && { name: input.name.trim() }),
    ...(input.description !== undefined && { description: input.description?.trim() || null }),
    ...(input.colour !== undefined && { colour: input.colour?.trim() || null }),
    ...(input.price !== undefined && { price: input.price }),
  };
}
export function toDto(row: WidgetRow): WidgetResponseDto { return row; }
