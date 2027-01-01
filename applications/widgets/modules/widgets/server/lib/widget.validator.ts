import { Value } from 'typebox/value';
import type { TSchema } from 'typebox';
import { createSchema, updateSchema, patchSchema, widgetSchema } from '../../widget.data-contracts';

function validate(schema: TSchema, input: unknown): string[] {
  return Value.Errors(schema, input).map(error => `${error.instancePath || '/'}: ${error.message}`);
}
export const validateCreate = (input: unknown) => validate(createSchema, input);
export const validateUpdate = (input: unknown) => validate(updateSchema, input);
export const validatePatch = (input: unknown) => validate(patchSchema, input);
export const validateResponse = (input: unknown) => validate(widgetSchema, input);
