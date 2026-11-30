"use strict";
/**
 * Auth Controller — Request Handlers
 * Handles HTTP requests for authentication endpoints
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.authController = void 0;
const auth_service_1 = require("../services/auth.service");
const helpers_1 = require("../utils/helpers");
class AuthController {
    /**
     * POST /api/auth/register
     */
    async register(req, res, next) {
        try {
            const result = await auth_service_1.authService.register(req.body, req);
            // Set refresh token as httpOnly cookie
            res.cookie('refreshToken', result.tokens.refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
            });
            (0, helpers_1.sendSuccess)(res, {
                user: result.user,
                accessToken: result.tokens.accessToken,
                refreshToken: result.tokens.refreshToken,
            }, 'Registration successful', 201);
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * POST /api/auth/login
     */
    async login(req, res, next) {
        try {
            const result = await auth_service_1.authService.login(req.body, req);
            res.cookie('refreshToken', result.tokens.refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 7 * 24 * 60 * 60 * 1000,
            });
            (0, helpers_1.sendSuccess)(res, {
                user: result.user,
                accessToken: result.tokens.accessToken,
                refreshToken: result.tokens.refreshToken,
            }, 'Login successful');
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * POST /api/auth/logout
     */
    async logout(req, res, next) {
        try {
            if (req.user) {
                await auth_service_1.authService.logout(req.user.userId, req);
            }
            res.clearCookie('refreshToken');
            (0, helpers_1.sendSuccess)(res, null, 'Logged out successfully');
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * POST /api/auth/refresh-token
     */
    async refreshToken(req, res, next) {
        try {
            const token = req.body.refreshToken || req.cookies?.refreshToken;
            if (!token) {
                res.status(401).json({ success: false, message: 'Refresh token is required' });
                return;
            }
            const tokens = await auth_service_1.authService.refreshToken(token);
            res.cookie('refreshToken', tokens.refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                maxAge: 7 * 24 * 60 * 60 * 1000,
            });
            (0, helpers_1.sendSuccess)(res, {
                accessToken: tokens.accessToken,
                refreshToken: tokens.refreshToken,
            }, 'Token refreshed successfully');
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * POST /api/auth/forgot-password
     */
    async forgotPassword(req, res, next) {
        try {
            const message = await auth_service_1.authService.forgotPassword(req.body.email);
            (0, helpers_1.sendSuccess)(res, null, message);
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * POST /api/auth/reset-password
     */
    async resetPassword(req, res, next) {
        try {
            await auth_service_1.authService.resetPassword(req.body.token, req.body.password);
            (0, helpers_1.sendSuccess)(res, null, 'Password reset successfully. Please login with your new password.');
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * PUT /api/auth/change-password
     */
    async changePassword(req, res, next) {
        try {
            await auth_service_1.authService.changePassword(req.user.userId, req.body.currentPassword, req.body.newPassword);
            (0, helpers_1.sendSuccess)(res, null, 'Password changed successfully. Please login again.');
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * GET /api/auth/profile
     */
    async getProfile(req, res, next) {
        try {
            const user = await auth_service_1.authService.getProfile(req.user.userId);
            (0, helpers_1.sendSuccess)(res, user, 'Profile retrieved successfully');
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * PUT /api/auth/profile
     */
    async updateProfile(req, res, next) {
        try {
            const user = await auth_service_1.authService.updateProfile(req.user.userId, req.body);
            (0, helpers_1.sendSuccess)(res, user, 'Profile updated successfully');
        }
        catch (error) {
            next(error);
        }
    }
}
exports.authController = new AuthController();
//# sourceMappingURL=auth.controller.js.map