import Type, { type TSchema } from 'typebox';
import type { HttpApiRouteDefinition, HttpApiRouting, InternalApiContract } from '@voyzu/runtime/contracts/http-api';
import { CodesRequestDto, FilterRequestDto } from '@voyzu/toolkit/params';
import { ErrorResponseBaseDto } from '@voyzu/toolkit/errors/schemas';
import { batchPatchSchema, batchUpdateSchema, codeSchema, createSchema, widgetSchema, patchSchema, updateSchema } from '../modules/widgets/widget.data-contracts';
import { reportRowSchema } from '../modules/reports/report.data-contracts';

type Handlers = typeof import('../modules/widgets/server/api/widget.http.handlers');
type HandlerName = keyof Handlers;
type Method = HttpApiRouteDefinition['method'];
type RequestDefinition = NonNullable<HttpApiRouteDefinition['request']>;
const records = Type.Array(widgetSchema);
const codePath = { code: { schema: codeSchema } };
const nonemptyArray = (schema: TSchema) => Type.Array(schema, { minItems: 1 });
const errors = Object.fromEntries([
  ['400', 'Invalid input'], ['401', 'Authentication required'], ['403', 'Access denied'],
  ['404', 'Record not found'], ['409', 'Conflict'], ['422', 'Business rule violation'], ['500', 'Server error'],
].map(([status, description]) => [status, { description, body: ErrorResponseBaseDto }]));

function route(method: Method, path: string, handler: HandlerName | 'report',
  status: '200' | '201' | '204', body?: TSchema, request?: RequestDefinition): HttpApiRouteDefinition {
  return {
    method, path: '/app/widgets' + path, access: 'authenticated',
    ...(request ? { request } : {}),
    responses: { [status]: { description: status === '204' ? 'Deleted' : status === '201' ? 'Created' : 'Success', ...(body ? { body } : {}) }, ...errors },
    loadHandler: async () => {
      const api = await import('../modules/widgets/server/api/widget.http.handlers');
      if (handler === 'report') {
        const reports = await import('../modules/reports/server/api/widget-report.http.handlers');
        return reports.handleAllWidgetsReport;
      }
      return api[handler];
    },
  };
}
const routes = {
  'widgets.list.internal': route('GET', '', 'handleList', '200', records),
  'widgets.create.internal': route('POST', '', 'handleCreate', '201', widgetSchema, { body: createSchema }),
  'widgets.filter.internal': route('POST', '/queries', 'handleFilter', '200', records, { body: FilterRequestDto }),
  'widgets.search.internal': route('GET', '/search-results', 'handleSearch', '200', records, { query: { q: { type: 'string', minLength: 1, pattern: '\\S', required: true } } }),
  'widgets.batch-get.internal': route('POST', '/selections', 'handleBatchGet', '200', records, { body: CodesRequestDto }),
  'widgets.batch-create.internal': route('POST', '/batches', 'handleBatchCreate', '201', records, { body: nonemptyArray(createSchema) }),
  'widgets.batch-update.internal': route('PUT', '/batches', 'handleBatchUpdate', '200', records, { body: nonemptyArray(batchUpdateSchema) }),
  'widgets.batch-patch.internal': route('PATCH', '/batches', 'handleBatchPatch', '200', records, { body: nonemptyArray(batchPatchSchema) }),
  'widgets.batch-delete.internal': route('DELETE', '/batches', 'handleBatchDelete', '204', undefined, { body: CodesRequestDto }),
  'widgets.batch-activate.internal': route('PUT', '/batches/activation', 'handleBatchActivate', '200', records, { body: CodesRequestDto }),
  'widgets.batch-deactivate.internal': route('DELETE', '/batches/activation', 'handleBatchDeactivate', '200', records, { body: CodesRequestDto }),
  'widgets.get.internal': route('GET', '/[code]', 'handleGet', '200', widgetSchema, { path: codePath }),
  'widgets.update.internal': route('PUT', '/[code]', 'handleUpdate', '200', widgetSchema, { path: codePath, body: updateSchema }),
  'widgets.patch.internal': route('PATCH', '/[code]', 'handlePatch', '200', widgetSchema, { path: codePath, body: patchSchema }),
  'widgets.delete.internal': route('DELETE', '/[code]', 'handleDelete', '204', undefined, { path: codePath }),
  'widgets.activate.internal': route('PUT', '/[code]/activation', 'handleActivate', '200', widgetSchema, { path: codePath }),
  'widgets.deactivate.internal': route('DELETE', '/[code]/activation', 'handleDeactivate', '200', widgetSchema, { path: codePath }),
  'widgets.report.internal': route('GET', '/reports/all-widgets', 'report', '200', Type.Array(reportRowSchema)),
} satisfies Record<string, HttpApiRouteDefinition>;

// Session-authenticated browser calls are distinct from the documented external API.
const internalRouting: HttpApiRouting = {
  roots: { '/app/widgets': { routes: {
    ...routes,
    ...Object.fromEntries((['view', 'download'] as const).map(mode => [
      'widgets.report.pdf.' + mode,
      {
        method: 'GET' as const,
        path: '/app/widgets/reports/all/pdf' + (mode === 'download' ? '/download' : ''),
        access: 'authenticated' as const,
        responses: { '200': { description: 'A4 landscape report.', contentType: 'application/pdf' }, ...errors },
        loadHandler: async () => {
          const pdf = await import('../modules/reports/server/api/widget-pdf.http.handlers');
          return mode === 'view' ? pdf.viewPdf : pdf.downloadPdf;
        },
      },
    ])),
  } } },
};
export const internalApi = { httpApiRouting: internalRouting } satisfies InternalApiContract;
