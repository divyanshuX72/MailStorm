/**
 * Auth Controller — Request Handlers
 * Handles HTTP requests for authentication endpoints
 */
import { Request, Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
declare class AuthController {
    /**
     * POST /api/auth/register
     */
    register(req: Request, res: Response, next: NextFunction): Promise<void>;
    /**
     * POST /api/auth/login
     */
    login(req: Request, res: Response, next: NextFunction): Promise<void>;
    /**
     * POST /api/auth/logout
     */
    logout(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /**
     * POST /api/auth/refresh-token
     */
    refreshToken(req: Request, res: Response, next: NextFunction): Promise<void>;
    /**
     * POST /api/auth/forgot-password
     */
    forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void>;
    /**
     * POST /api/auth/reset-password
     */
    resetPassword(req: Request, res: Response, next: NextFunction): Promise<void>;
    /**
     * PUT /api/auth/change-password
     */
    changePassword(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /**
     * GET /api/auth/profile
     */
    getProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /**
     * PUT /api/auth/profile
     */
    updateProfile(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
}
export declare const authController: AuthController;
export {};
//# sourceMappingURL=auth.controller.d.ts.map