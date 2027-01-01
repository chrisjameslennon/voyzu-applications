import type { UiSurface, UiSurfaceMenuGroup, UiSurfaceMenuItem } from '@voyzu/runtime/contracts/ui-surface';
import { guideIndex, type GuideItem } from '../../../libraries/docs/index.ts';

function items(entries: Record<string, GuideItem>): UiSurfaceMenuItem[] {
  return Object.values(entries).map(({ document, children, ...item }) => ({
      ...item,
      ...(document ? { routeId: 'docs.page.' + document } : {}),
      ...(children ? { children: items(children) } : {}),
  }));
}

export const guideGroups: UiSurfaceMenuGroup[] = guideIndex.groups.map(group => ({
  label: group.label, items: items(group.items),
}));

export const uiSurface = { navigation: {
  developerNav: [{ label: 'Developer Guide', routeId: 'docs.home', order: 5, leftNavMenuItems: guideGroups }],
} } as const satisfies UiSurface;
