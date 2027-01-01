import Type from 'typebox';
const nullable = Type.Union([Type.String(), Type.Null()]);
export const AuditDeltaDtoSchema = Type.Record(Type.String(), Type.Object({oldValue: Type.Optional(Type.Unknown()), newValue: Type.Optional(Type.Unknown())}, {additionalProperties:false}));
export const AuditEventDtoSchema = Type.Object({
  id: Type.Integer(), code: Type.String(), appName: nullable,
  actorType: Type.Union([Type.Literal('APP'),Type.Literal('API'),Type.Literal('SYSTEM')]),
  userId: nullable, userName: nullable, userCode: nullable,
  action: Type.Union([Type.Literal('INSERT'),Type.Literal('UPDATE'),Type.Literal('DELETE')]),
  entityName: Type.String(), entityId: nullable, entityCode: nullable,
  mutationId: Type.String(), creationDate: Type.String(), changes: AuditDeltaDtoSchema,
}, {additionalProperties:false});
export type AuditEventDto = Type.Static<typeof AuditEventDtoSchema>;
export const AuditListDtoSchema = Type.Object({items: Type.Array(AuditEventDtoSchema), nextCursor: nullable, totalMatching: Type.Integer({minimum:0})}, {additionalProperties:false});
export type AuditListDto = Type.Static<typeof AuditListDtoSchema>;
export const AuditCountDtoSchema = Type.Object({count: Type.Integer({minimum:0})});
export const AuditQueryDtoSchema = Type.Partial(Type.Object({
  appName: Type.String(), entityName: Type.String(), entityId: Type.String(), entityCode: Type.String(), mutationId: Type.String(), userId: Type.String(),
  dateFrom: Type.String({pattern:'^[0-9]{4}-[0-9]{2}-[0-9]{2}$'}), dateTo: Type.String({pattern:'^[0-9]{4}-[0-9]{2}-[0-9]{2}$'}),
  search: Type.String(), cursor: Type.String({pattern:'^[0-9]+$'}),
}, {additionalProperties:false}));
export type AuditQueryDto = Type.Static<typeof AuditQueryDtoSchema>;
