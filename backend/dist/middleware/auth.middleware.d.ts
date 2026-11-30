/**
 * Authentication Middleware
 * Verifies JWT access tokens and injects user data into requests
 */
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
/**
 * Verify the access token from the Authorization header
 * Format: Bearer <token>
 */
export declare function authenticate(req: AuthenticatedRequest, _res: Response, next: NextFunction): void;
/**
 * Optional authentication — doesn't fail if no token present
 * Useful for endpoints that work for both authenticated and anonymous users
 */
export declare function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void;
//# sourceMappingURL=auth.middleware.d.ts.map