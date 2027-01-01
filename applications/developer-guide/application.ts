import type { VoyzuApplicationDefinition } from '@voyzu/runtime/contracts/application';
import { pageRouting } from './contracts/page-routing';
import { uiSurface } from './contracts/ui-surface';
export default { pageRouting, uiSurface, publicAssets: './public-assets' } satisfies VoyzuApplicationDefinition;
