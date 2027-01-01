import Type from 'typebox';
import { WidgetsSchema as ReadSchema } from '../../data-models/.generated/widgets/widgets.read.typebox';
import { WidgetsSchema as CreateSchema } from '../../data-models/.generated/widgets/widgets.create.typebox';
import { WidgetsSchema as UpdateSchema } from '../../data-models/.generated/widgets/widgets.update.typebox';

// The API assigns identity keys. Status changes have dedicated operations.
export const createSchema = Type.Omit(CreateSchema, ['id']);
export const updateSchema = UpdateSchema;
export const patchSchema = Type.Partial(updateSchema);
export const codeSchema = Type.Index(Type.Required(ReadSchema), ['code']);
export const batchUpdateSchema = Type.Object({ code: codeSchema, ...updateSchema.properties }, { additionalProperties: false });
export const batchPatchSchema = Type.Object({ code: codeSchema, ...patchSchema.properties }, { additionalProperties: false });
// Generated read fields are optional; this endpoint always supplies these four fields.
export const widgetSchema = Type.Object({
  ...ReadSchema.properties,
  ...Type.Required(Type.Pick(ReadSchema, ['id', 'code', 'name', 'status'])).properties,
}, { additionalProperties: false });

export type WidgetCreateRequestDto = Type.Static<typeof createSchema>;
export type WidgetUpdateRequestDto = Type.Static<typeof updateSchema>;
export type WidgetPatchRequestDto = Type.Static<typeof patchSchema>;
export type WidgetBatchUpdateRequestDto = Type.Static<typeof batchUpdateSchema>;
export type WidgetBatchPatchRequestDto = Type.Static<typeof batchPatchSchema>;
export type WidgetResponseDto = Type.Static<typeof widgetSchema>;
