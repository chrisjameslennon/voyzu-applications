import type { VoyzuApplicationDefinition } from '@voyzu/runtime/contracts/application';
import { pageRouting } from './contracts/page-routing';
import { uiSurface } from './contracts/ui-surface';
import { internalApi } from './contracts/internal-api';
import { externalApi } from './contracts/external-api';

export default {
  dataModelsDirectory: './data-models',
  scripts: './scripts',
  install: context => import('./install/install').then(module => module.install(context)),
  uninstall: context => import('./install/uninstall').then(module => module.uninstall(context)),
  pageRouting,
  uiSurface,
  internalApi,
  externalApi,
} satisfies VoyzuApplicationDefinition;
