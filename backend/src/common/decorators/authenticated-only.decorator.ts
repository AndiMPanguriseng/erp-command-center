import { SetMetadata } from '@nestjs/common';

export const ALLOW_AUTHENTICATED_KEY = 'allowAuthenticated';
/**
 * Route is open to any authenticated user, regardless of role.
 * Use only for routes that must not require a specific role.
 */
export const AuthenticatedOnly = () =>
  SetMetadata(ALLOW_AUTHENTICATED_KEY, true);
