import { InputValidationError } from '@voyzu/toolkit/errors';
import { compileSchema } from '@voyzu/toolkit/validation';
import { AuditQueryDtoSchema, type AuditQueryDto } from '../../audit.contracts';
const validator = compileSchema(AuditQueryDtoSchema);
export function validateAuditQuery(raw: unknown): AuditQueryDto {
  if (!validator.Check(raw)) throw new InputValidationError('Invalid audit query.');
  const query = raw as AuditQueryDto;
  for (const date of [query.dateFrom,query.dateTo]) if(date && (Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0,10)!==date)) throw new InputValidationError('Invalid audit date.');
  if(query.dateFrom && query.dateTo && query.dateFrom>query.dateTo) throw new InputValidationError('Date from must be before date to.');
  if(query.cursor && BigInt(query.cursor)>2147483647n) throw new InputValidationError('Invalid audit cursor.');
  return query;
}
