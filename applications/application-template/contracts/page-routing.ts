import type { PageRouting } from '@voyzu/runtime/contracts/page-routing';

export const pageRouting = {
  access: 'authenticated',
  roots: {
    '/application-template': {
      routes: {
        'application-template.welcome': {
          path: '/application-template',
          pageTitle: 'Application Template',
          loadPage: () => import('../modules/welcome/page').then(module => module.default),
        },
      },
    },
  },
} satisfies PageRouting;
