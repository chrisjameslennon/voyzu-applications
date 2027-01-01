import { createElement } from 'react';
import type { PageRouteDefinition } from '@voyzu/runtime/contracts/page-routing';
import { referenceIndex } from '../../../../libraries/ui-reference/index.ts';
import { loadReferencePage } from '../../../../libraries/ui-reference/pages.ts';

const root = '/implementer-tools/ui-reference';

export const pageRoutes: Record<string, PageRouteDefinition> = Object.fromEntries(
  Object.entries(referenceIndex.pages).map(([name, page]) => ['voyzu.ui-reference.page.' + name, {
    path: root + page.path,
    pageTitle: page.title,
    access: ['implementer'] as const,
    loadPage: async () => {
      const Page = await loadReferencePage(name);
      return function UiReferencePage() { return createElement(Page, { referenceRoot: root }); };
    },
  }]),
);
