import type { VoyzuApplicationDefinition } from '@voyzu/runtime/contracts/application';
import { authenticate } from './modules/authentication';

export default { authenticate, uiSurface: {
  overrides: { user: () => import('./modules/DeveloperUserMenu').then(m => m.DeveloperUserMenu) },
} } satisfies VoyzuApplicationDefinition;
