"use strict";
/**
 * Authentication Service — Business Logic
 * Handles password hashing, JWT generation, token rotation, and password reset
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authService = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = __importDefault(require("crypto"));
const env_1 = require("../config/env");
const user_repository_1 = require("../repositories/user.repository");
const helpers_1 = require("../utils/helpers");
const database_1 = __importDefault(require("../config/database"));
const constants_1 = require("../utils/constants");
const logger_1 = __importDefault(require("../utils/logger"));
const SALT_ROUNDS = 12;
class AuthService {
    /**
     * Register a new user
     */
    async register(input, req) {
        // Check for existing user
        const existingUser = await user_repository_1.userRepository.findByEmail(input.email);
        if (existingUser) {
            throw new helpers_1.AppError('A user with this email already exists', 409);
        }
        // Hash password
        const hashedPassword = await bcryptjs_1.default.hash(input.password, SALT_ROUNDS);
        // Create user
        const user = await user_repository_1.userRepository.create({
            name: input.name,
            email: input.email,
            password: hashedPassword,
            phone: input.phone,
            company: input.company,
        });
        // Generate tokens
        const tokens = this.generateTokenPair({
            userId: user.id,
            email: user.email,
            role: user.role,
        });
        // Store refresh token
        await user_repository_1.userRepository.updateRefreshToken(user.id, tokens.refreshToken);
        // Log activity
        await this.logActivity(user.id, constants_1.ACTIVITY.REGISTER, constants_1.ENTITY.USER, user.id, req);
        logger_1.default.info(`User registered: ${user.email}`);
        // Return user without sensitive data
        const { password: _, refreshToken: __, resetToken: ___, resetTokenExp: ____, ...safeUser } = user;
        return { user: safeUser, tokens };
    }
    /**
     * Login with email and password
     */
    async login(input, req) {
        // Find user
        const user = await user_repository_1.userRepository.findByEmail(input.email);
        if (!user) {
            throw new helpers_1.AppError('Invalid email or password', 401);
        }
        // Check if user is active
        if (!user.isActive) {
            throw new helpers_1.AppError('Your account has been deactivated. Please contact support.', 403);
        }
        // Verify password
        const isPasswordValid = await bcryptjs_1.default.compare(input.password, user.password);
        if (!isPasswordValid) {
            throw new helpers_1.AppError('Invalid email or password', 401);
        }
        // Generate tokens
        const tokens = this.generateTokenPair({
            userId: user.id,
            email: user.email,
            role: user.role,
        });
        // Store refresh token and update last login
        await Promise.all([
            user_repository_1.userRepository.updateRefreshToken(user.id, tokens.refreshToken),
            user_repository_1.userRepository.updateLastLogin(user.id),
        ]);
        // Log activity
        await this.logActivity(user.id, constants_1.ACTIVITY.LOGIN, constants_1.ENTITY.USER, user.id, req);
        logger_1.default.info(`User logged in: ${user.email}`);
        const { password: _, refreshToken: __, resetToken: ___, resetTokenExp: ____, ...safeUser } = user;
        return { user: safeUser, tokens };
    }
    /**
     * Logout — invalidate refresh token
     */
    async logout(userId, req) {
        await user_repository_1.userRepository.updateRefreshToken(userId, null);
        await this.logActivity(userId, constants_1.ACTIVITY.LOGOUT, constants_1.ENTITY.USER, userId, req);
        logger_1.default.info(`User logged out: ${userId}`);
    }
    /**
     * Refresh the access token using a valid refresh token
     * Implements token rotation: old refresh token is invalidated
     */
    async refreshToken(refreshToken) {
        try {
            // Verify the refresh token
            const decoded = jsonwebtoken_1.default.verify(refreshToken, env_1.env.JWT_REFRESH_SECRET);
            // Find user and verify stored refresh token matches
            const user = await user_repository_1.userRepository.findById(decoded.userId);
            if (!user || user.refreshToken !== refreshToken) {
                throw new helpers_1.AppError('Invalid refresh token', 401);
            }
            if (!user.isActive) {
                throw new helpers_1.AppError('Account deactivated', 403);
            }
            // Generate new token pair (rotation)
            const tokens = this.generateTokenPair({
                userId: user.id,
                email: user.email,
                role: user.role,
            });
            // Update stored refresh token
            await user_repository_1.userRepository.updateRefreshToken(user.id, tokens.refreshToken);
            return tokens;
        }
        catch (error) {
            if (error instanceof helpers_1.AppError)
                throw error;
            throw new helpers_1.AppError('Invalid or expired refresh token', 401);
        }
    }
    /**
     * Change password for authenticated user
     */
    async changePassword(userId, currentPassword, newPassword) {
        const user = await user_repository_1.userRepository.findById(userId);
        if (!user) {
            throw new helpers_1.AppError('User not found', 404);
        }
        // Verify current password
        const isValid = await bcryptjs_1.default.compare(currentPassword, user.password);
        if (!isValid) {
            throw new helpers_1.AppError('Current password is incorrect', 400);
        }
        // Hash new password
        const hashedPassword = await bcryptjs_1.default.hash(newPassword, SALT_ROUNDS);
        await user_repository_1.userRepository.update(userId, { password: hashedPassword });
        // Invalidate all sessions
        await user_repository_1.userRepository.updateRefreshToken(userId, null);
        logger_1.default.info(`Password changed for user: ${userId}`);
    }
    /**
     * Initiate forgot password flow
     * Generates reset token and stores it (in production, send email with reset link)
     */
    async forgotPassword(email) {
        const user = await user_repository_1.userRepository.findByEmail(email);
        // Always return success to prevent email enumeration
        if (!user) {
            return 'If an account with that email exists, a password reset link has been sent.';
        }
        // Generate reset token
        const resetToken = crypto_1.default.randomBytes(32).toString('hex');
        const resetTokenExp = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
        await user_repository_1.userRepository.setResetToken(user.id, resetToken, resetTokenExp);
        // In production, send email with reset link:
        // const resetUrl = `${env.APP_URL}/reset-password?token=${resetToken}`;
        // await emailService.sendResetEmail(user.email, resetUrl);
        logger_1.default.info(`Password reset requested for: ${email}`, { resetToken });
        return 'If an account with that email exists, a password reset link has been sent.';
    }
    /**
     * Reset password using token
     */
    async resetPassword(token, newPassword) {
        const user = await user_repository_1.userRepository.findByResetToken(token);
        if (!user) {
            throw new helpers_1.AppError('Invalid or expired reset token', 400);
        }
        // Hash new password
        const hashedPassword = await bcryptjs_1.default.hash(newPassword, SALT_ROUNDS);
        // Update password and clear reset token
        await user_repository_1.userRepository.update(user.id, { password: hashedPassword });
        await user_repository_1.userRepository.clearResetToken(user.id);
        // Invalidate all sessions
        await user_repository_1.userRepository.updateRefreshToken(user.id, null);
        logger_1.default.info(`Password reset completed for user: ${user.id}`);
    }
    /**
     * Get user profile (without sensitive data)
     */
    async getProfile(userId) {
        const user = await user_repository_1.userRepository.findById(userId);
        if (!user) {
            throw new helpers_1.AppError('User not found', 404);
        }
        const { password, refreshToken, resetToken, resetTokenExp, ...safeUser } = user;
        return safeUser;
    }
    /**
     * Update user profile
     */
    async updateProfile(userId, data) {
        const user = await user_repository_1.userRepository.update(userId, data);
        const { password, refreshToken, resetToken, resetTokenExp, ...safeUser } = user;
        return safeUser;
    }
    // ============================================
    // PRIVATE METHODS
    // ============================================
    /**
     * Generate JWT access and refresh token pair
     */
    generateTokenPair(payload) {
        const accessToken = jsonwebtoken_1.default.sign(payload, env_1.env.JWT_ACCESS_SECRET, {
            expiresIn: env_1.env.JWT_ACCESS_EXPIRY,
        });
        const refreshToken = jsonwebtoken_1.default.sign(payload, env_1.env.JWT_REFRESH_SECRET, {
            expiresIn: env_1.env.JWT_REFRESH_EXPIRY,
        });
        return { accessToken, refreshToken };
    }
    /**
     * Log user activity
     */
    async logActivity(userId, action, entity, entityId, req) {
        try {
            await database_1.default.activityLog.create({
                data: {
                    userId,
                    action,
                    entity,
                    entityId,
                    ipAddress: req ? (0, helpers_1.getClientIp)(req) : null,
                    userAgent: req?.headers?.['user-agent'] || null,
                },
            });
        }
        catch (error) {
            // Don't fail the main operation if logging fails
            logger_1.default.error('Failed to log activity', { error, action, entity });
        }
    }
}
exports.authService = new AuthService();
//# sourceMappingURL=auth.service.js.map