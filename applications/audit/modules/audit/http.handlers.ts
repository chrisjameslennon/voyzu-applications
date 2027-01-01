import { ok, errorResponse, unauthorizedError } from '@voyzu/toolkit/http';
import { ForbiddenError } from '@voyzu/toolkit/errors';
import { listAuditEvents, countAuditEvents, exportAuditEvents, getAuditEvent } from './server/lib/audit.service';
import { validateAuditQuery } from './server/lib/audit.validator';
import type { HttpApiHandlerContext } from '@voyzu/runtime/contracts/http-api';
export async function handleAudit(request: Request, context: HttpApiHandlerContext<{ id?: string }>): Promise<Response> {
  try {
    const { user } = context;
    if (!user?.id) return unauthorizedError('Authentication is required.');
    if (!Array.isArray(user.permissions) || !user.permissions.includes('admin')) throw new ForbiddenError('Administrator access required.');
    const url = new URL(request.url), tail = url.pathname.replace(/\/$/,'').split('/').pop();
    const query = validateAuditQuery(context.queryParams);
    const data = tail === 'audit' ? await listAuditEvents(query) : tail === 'count' ? await countAuditEvents(query) : tail === 'export' ? await exportAuditEvents(query) : await getAuditEvent(context.pathParams.id!);
    const response = ok(data); response.headers.set('Cache-Control','no-store'); return response;
  } catch(error) { return errorResponse(error); }
}
