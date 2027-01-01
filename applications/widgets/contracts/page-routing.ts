import type { PageRouting } from '@voyzu/runtime/contracts/page-routing';

export const pageRouting = {
  roots: {
    '/widgets': {
      routes: {
        'voyzu.widgets.page.list': {
          path: '/widgets', pageTitle: 'Widgets', access: 'authenticated',
          loadPage: () => import('../modules/widgets/server/pages/WidgetsListPage').then(m => m.WidgetsListPage),
        },
        'voyzu.widgets.page.detail': {
          path: '/widgets/[code]', pageTitle: 'Widget', access: 'authenticated',
          pathParams: { code: { type: 'string', pattern: '^[A-Z0-9][A-Z0-9_-]*$' } },
          loadPage: () => import('../modules/widgets/server/pages/WidgetDetailPage').then(m => m.WidgetDetailPage),
        },
        'voyzu.widgets.reports.page.all': {
          path: '/widgets/reports/all', pageTitle: 'All Widgets', access: 'authenticated',
          loadPage: () => import('../modules/reports/server/pages/AllWidgetsReportPage').then(m => m.AllWidgetsReportPage),
        },
        'voyzu.widgets.reports.page.all.printable': {
          path: '/widgets/reports/all/printable', pageTitle: 'All Widgets', access: 'authenticated', unframed: true,
          loadPage: () => import('../modules/reports/server/pages/AllWidgetsReportPage').then(m => m.AllWidgetsReportPage),
        },
      }
    },
  },
} satisfies PageRouting;
