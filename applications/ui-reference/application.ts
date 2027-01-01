import leftMenu from "./contracts/left-nav";

import { mergePageRoutes } from "@voyzu/runtime/contracts/page-routing";
import { pageRoutes as uiReferencePageRoutes } from "./modules/ui-reference/pages.routes.ts";
import type { VoyzuApplicationDefinition } from "@voyzu/runtime/contracts/application";


export const uiReferencePackage = {
  uiSurface: {
    navigation: {
      developerNav: [{
        label: 'UI Reference', order: 6,
        routeId: 'voyzu.ui-reference.page.importing-references',
        leftNavMenuItems: leftMenu,
      }],
    },
  },
  pageRouting: {
    help: {
      baseUrl: 'https://voyzu.gitbook.io/docs/',
      defaultCaption: 'About UI Reference',
      defaultPath: 'voyzu-platform-patterns/ui-reference',
    },
    roots: {
      "/implementer-tools/ui-reference": {
        routes: mergePageRoutes(
          uiReferencePageRoutes,
        ),
      },
    },
  },
  internalApi: {httpApiRouting: {
    roots: {},
  }},
} as const satisfies VoyzuApplicationDefinition;

export default uiReferencePackage;
