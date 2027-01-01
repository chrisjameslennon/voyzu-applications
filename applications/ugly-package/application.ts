import { httpApiRoutes as routes0 } from "./api/http-api.routes.ts";
import { mergePageRoutes } from "@voyzu/runtime/contracts/page-routing";
import { pageRoutes as uglyPageRoutes } from "./modules/ugly/pages.routes.ts";
import type { VoyzuApplicationDefinition } from "@voyzu/runtime/contracts/application";


export const uglyPackage = {
  publicAssets: './public-assets',
  uiSurface: {
    navigation: {
      topNav: [{
        label: 'Ugly Package',
        routeId: 'voyzu.ugly-package.page.home',
      }],
    },
  },
  pageRouting: {
    access: 'authenticated',
    roots: {
      "/ugly-package": {
        routes: mergePageRoutes(
          uglyPageRoutes,
        ),
      },
    },
  },
  externalApi: {httpApiRouting: {
    description: "Operations HTTP operations for @voyzu/ugly-package.",
    roots: { "/ugly-package": { description: "Ugly operations.", routes: routes0 } },
  }},
} as const satisfies VoyzuApplicationDefinition;

export default uglyPackage;
