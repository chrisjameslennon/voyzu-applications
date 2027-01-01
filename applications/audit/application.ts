import type { VoyzuApplicationDefinition } from '@voyzu/runtime/contracts/application';
import { internalApi, externalApi } from './contracts/http-api';
import { auditRoutes } from './modules/audit/pages.routes';
export default {
  dataModelsDirectory:'./data-models',
  scripts:'./scripts',
  install:context=>import('./install/install').then(m=>m.install(context)),
  uninstall:context=>import('./install/install').then(m=>m.uninstall(context)),
  pageRouting:{access:['admin'], roots:{'/settings/audit':{routes:auditRoutes}}},
  uiSurface: { navigation: { settings: [{
    label: 'Audit', routeId: 'audit.list',
    leftNavMenuItems: [{ label: 'Audit', items: [
      { label: 'Audit Log', icon: 'history', routeId: 'audit.list' },
      { label: 'Trigger Coverage', icon: 'fact_check', routeId: 'audit.coverage' },
    ] }],
  }] } },
  internalApi, externalApi,
} satisfies VoyzuApplicationDefinition;
