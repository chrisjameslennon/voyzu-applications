import type { PageRouteDefinition } from '@voyzu/runtime/contracts/page-routing';
const queryParams=Object.fromEntries(['appName','entityName','entityCode','entityId','mutationId','userId','dateFrom','dateTo','search'].map(key=>[key,{type:'string' as const}]));
export const auditRoutes = {
  'audit.list':{path:'/settings/audit',pageTitle:'Audit Log',queryParams,loadPage:()=>import('./server/pages/AuditEventsPage').then(m=>m.AuditEventsPage)},
  'audit.detail':{path:'/settings/audit/[id]',pageTitle:'Audit Event',pathParams:{id:{type:'string'}},queryParams,loadPage:()=>import('./server/pages/AuditEventDetailPage').then(m=>m.AuditEventDetailPage)},
  'audit.coverage':{path:'/settings/audit/coverage',pageTitle:'Trigger Coverage',loadPage:()=>import('./server/pages/TriggerCoveragePage').then(m=>m.TriggerCoveragePage)},
} satisfies Record<string, PageRouteDefinition>;
