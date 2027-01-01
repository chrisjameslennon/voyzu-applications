import type { PageRouting } from '@voyzu/runtime/contracts/page-routing';
import { guideIndex } from '../../../libraries/docs/index.ts';

const root = '/guides';

export const pageRouting: PageRouting = { roots: { [root]: { routes: {
  'docs.home': { path: root, pageTitle: 'Developer Guide', access: ['implementer'], loadPage: async () => {
    const { redirect } = await import('next/navigation');
    return function GuideHome() { return redirect(root + guideIndex.pages[guideIndex.home].path); };
  } },
  ...Object.fromEntries(Object.entries(guideIndex.pages).map(([name, page]) => ['docs.page.' + name, {
    path: root + page.path, pageTitle: page.title, access: ['implementer'] as const,
    loadPage: async () => {
      const { MarkdownPage } = await import('../modules/guides/MarkdownPage');
      return function DocumentationPage() { return MarkdownPage({ name }); };
    },
  }])),
} } } };
