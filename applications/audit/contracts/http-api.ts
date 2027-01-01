import Type from 'typebox';
import type { HttpApiRouting, InternalApiContract, ExternalApiContract } from '@voyzu/runtime/contracts/http-api';
import { ErrorResponseBaseDto } from '@voyzu/toolkit/errors/schemas';
import { AuditEventDtoSchema, AuditListDtoSchema, AuditQueryDtoSchema, AuditCountDtoSchema } from '../modules/audit/audit.contracts';
function routing(root: string, scope: string): HttpApiRouting {
  const query = Object.fromEntries(Object.entries(AuditQueryDtoSchema.properties).map(([key, schema]) => [key, { schema }]));
  const endpoints = [
    ['list','',AuditListDtoSchema],
    ['count','/count',AuditCountDtoSchema],
    ['export','/export',Type.Array(AuditEventDtoSchema)],
    ['detail','/[id]',AuditEventDtoSchema],
  ] as const;
  return {access:['admin'], ...(scope === 'external' ? {description:'Database mutation history.'} : {}), roots:{[root]:{...(scope === 'external' ? {description:'Read and export audit records.'} : {}),routes:Object.fromEntries(endpoints.map(([name,suffix,body]) => [
    'audit.'+scope+'.'+name, {
      method:'GET' as const, path:root+suffix,
      ...(scope === 'external' ? {caption:'Audit '+name, description:'Administrator-only mutation history.'} : {}),
      request:{query,...(name==='detail'?{path:{id:{schema:Type.String({pattern:'^[0-9]+$'})}}}:{})},
      responses:{'200':{description:'Success',body},...Object.fromEntries(['400','401','403','404','500'].map(status=>[status,{description:'Error',body:ErrorResponseBaseDto}]))},
      loadHandler:()=>import('../modules/audit/http.handlers').then(m=>m.handleAudit),
    },
  ]))}}};
}
export const internalApi = {httpApiRouting:routing('/app/settings/audit','internal')} satisfies InternalApiContract;
export const externalApi = {httpApiRouting:routing('/audit','external')} satisfies ExternalApiContract;
