/**
 * Role-Based Access Control Middleware
 * Restricts access based on user roles (ADMIN, USER)
 */
import { Response, NextFunction } from 'express';
import { UserRole } from '@prisma/client';
import { AuthenticatedRequest } from '../types';
/**
 * Create a middleware that requires specific role(s)
 * Usage: requireRole('ADMIN') or requireRole('ADMIN', 'USER')
 */
export declare function requireRole(...roles: UserRole[]): (req: AuthenticatedRequest, _res: Response, next: NextFunction) => void;
/**
 * Middleware to check if user is an admin
 */
export declare const requireAdmin: (req: AuthenticatedRequest, _res: Response, next: NextFunction) => void;
/**
 * Middleware to ensure the user can only access their own resources
 * Compares req.params.userId with the authenticated user's ID
 */
export declare function requireOwnership(req: AuthenticatedRequest, _res: Response, next: NextFunction): void;
//# sourceMappingURL=role.middleware.d.ts.map