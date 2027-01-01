import type { UiSurface } from '@voyzu/runtime/contracts/ui-surface';

export const uiSurface: UiSurface = {
  navigation: {
    topNav: [{
      label: 'Widgets', routeId: 'voyzu.widgets.page.list',
      leftNavMenuItems: [
        { label: 'Widgets', icon: 'widget_menu', routeId: 'voyzu.widgets.page.list' },
        { label: 'Reports', items: [{ label: 'All Widgets', icon: 'summarize', routeId: 'voyzu.widgets.reports.page.all' }] },
      ],
    }],
  },
};
