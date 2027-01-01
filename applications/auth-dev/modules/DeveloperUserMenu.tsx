import type { UiSurfaceUserMenuProps } from '@voyzu/runtime/contracts/ui-surface';
import { UserMenu } from '@voyzu/components';
import typography from '@voyzu/style/typography.module.css';

/** The local developer identity has no profile, preferences or session actions. */
export function DeveloperUserMenu(user: UiSurfaceUserMenuProps) {
  return <UserMenu code={user.code} displayName={user.displayName}>
    <a className={typography.link} style={{ fontSize: 'var(--voyzu-font-size-caption)', whiteSpace: 'nowrap' }} href="/guides/authentication">Learn more about Voyzu auth</a>
  </UserMenu>;
}
