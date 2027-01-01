export const pageRoutes = {
  "voyzu.ugly-package.page.home": {
    path: "/ugly-package",
    loadPage: () => import("./server/pages/UglyHomePage").then((module) => module.UglyHomePage),
    pageTitle: "Ugly Package",
  },
  "voyzu.ugly-package.page.developer-freedom": {
    path: "/ugly-package/developer-freedom",
    loadPage: () => import("./server/pages/DeveloperFreedomPage").then((module) => module.DeveloperFreedomPage),
    pageTitle: "the bare minimum",
  },
  "voyzu.ugly-package.page.byo-dependencies": {
    path: "/ugly-package/byo-dependencies",
    loadPage: () => import("./server/pages/ByoDependenciesPage").then((module) => module.ByoDependenciesPage),
    pageTitle: "BYO Dependencies",
  },
  "voyzu.ugly-package.page.raw-request-response": {
    queryParams: {
      view: { type: "string" },
    },
    path: "/ugly-package/raw-request-response",
    loadPage: () => import("./server/pages/RawRequestResponsePage").then((module) => module.RawRequestResponsePage),
    pageTitle: "Raw request / response",
  },
} as const;
