import Type, { type TSchema } from 'typebox';
import type { HttpApiRouteDefinition, ExternalApiContract } from '@voyzu/runtime/contracts/http-api';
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
  caption: string, description: string, status: '200' | '201' | '204', body?: TSchema, request?: RequestDefinition): HttpApiRouteDefinition {
  return {
    method, path: '/widgets' + path, caption, description, access: 'authenticated',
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
  'widgets.list': route('GET', '', 'handleList', 'List widgets', 'Lists all widgets.', '200', records),
  'widgets.create': route('POST', '', 'handleCreate', 'Create widget', 'Creates an active widget with a positive price.', '201', widgetSchema, { body: createSchema }),
  'widgets.filter': route('POST', '/queries', 'handleFilter', 'Filter widgets', 'Applies the shared filter and list options contract.', '200', records, { body: FilterRequestDto }),
  'widgets.search': route('GET', '/search-results', 'handleSearch', 'Search widgets', 'Searches code, name, description and colour.', '200', records, { query: { q: { type: 'string', minLength: 1, pattern: '\\S', required: true } } }),
  'widgets.batch-get': route('POST', '/selections', 'handleBatchGet', 'Batch get', 'Gets widgets by business code.', '200', records, { body: CodesRequestDto }),
  'widgets.batch-create': route('POST', '/batches', 'handleBatchCreate', 'Batch create', 'Creates widgets atomically.', '201', records, { body: nonemptyArray(createSchema) }),
  'widgets.batch-update': route('PUT', '/batches', 'handleBatchUpdate', 'Batch update', 'Fully updates widgets atomically.', '200', records, { body: nonemptyArray(batchUpdateSchema) }),
  'widgets.batch-patch': route('PATCH', '/batches', 'handleBatchPatch', 'Batch patch', 'Partially updates widgets atomically.', '200', records, { body: nonemptyArray(batchPatchSchema) }),
  'widgets.batch-delete': route('DELETE', '/batches', 'handleBatchDelete', 'Batch delete', 'Deletes inactive widgets atomically.', '204', undefined, { body: CodesRequestDto }),
  'widgets.batch-activate': route('PUT', '/batches/activation', 'handleBatchActivate', 'Batch activate', 'Activates widgets with positive prices atomically; already active widgets are unchanged.', '200', records, { body: CodesRequestDto }),
  'widgets.batch-deactivate': route('DELETE', '/batches/activation', 'handleBatchDeactivate', 'Batch deactivate', 'Deactivates widgets atomically; already inactive widgets are unchanged.', '200', records, { body: CodesRequestDto }),
  'widgets.get': route('GET', '/[code]', 'handleGet', 'Get widget', 'Gets a widget by business code.', '200', widgetSchema, { path: codePath }),
  'widgets.update': route('PUT', '/[code]', 'handleUpdate', 'Update widget', 'Fully updates writable fields.', '200', widgetSchema, { path: codePath, body: updateSchema }),
  'widgets.patch': route('PATCH', '/[code]', 'handlePatch', 'Patch widget', 'Partially updates writable fields.', '200', widgetSchema, { path: codePath, body: patchSchema }),
  'widgets.delete': route('DELETE', '/[code]', 'handleDelete', 'Delete widget', 'Deletes an inactive widget.', '204', undefined, { path: codePath }),
  'widgets.activate': route('PUT', '/[code]/activation', 'handleActivate', 'Activate widget', 'Activates a widget with a positive price; already active widgets are unchanged.', '200', widgetSchema, { path: codePath }),
  'widgets.deactivate': route('DELETE', '/[code]/activation', 'handleDeactivate', 'Deactivate widget', 'Deactivates a widget; already inactive widgets are unchanged.', '200', widgetSchema, { path: codePath }),
} satisfies Record<string, HttpApiRouteDefinition>;

export const externalApi = {
  httpApiRouting: {
    description: 'Manage widgets, descriptions, colours, prices and availability.',
    roots: {
      '/widgets': {
        description: 'Read, create, update, delete, search and transition widgets.',
        routes,
      },
      '/widgets/reports': {
        description: 'Widget reporting operations.',
        routes: {
          'widgets.report': route('GET', '/reports/all-widgets', 'report', 'All widgets report', 'Returns all widgets in report form.', '200', Type.Array(reportRowSchema)),
        },
      },
    },
  },
} satisfies ExternalApiContract;
