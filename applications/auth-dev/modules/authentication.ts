import type { Authenticate } from '@voyzu/runtime/contracts/authentication';

export const authenticate: Authenticate = async () =>
  process.env.NODE_ENV === 'development' ? {
    id: 'voyzu-development', code: 'developer', displayName: 'Local developer',
    permissions: ['admin', 'implementer'],
  } : null;
