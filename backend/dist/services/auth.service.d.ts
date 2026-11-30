/**
 * Authentication Service — Business Logic
 * Handles password hashing, JWT generation, token rotation, and password reset
 */
import { TokenPair, RegisterInput, LoginInput } from '../types';
import { User } from '@prisma/client';
declare class AuthService {
    /**
     * Register a new user
     */
    register(input: RegisterInput, req?: any): Promise<{
        user: Partial<User>;
        tokens: TokenPair;
    }>;
    /**
     * Login with email and password
     */
    login(input: LoginInput, req?: any): Promise<{
        user: Partial<User>;
        tokens: TokenPair;
    }>;
    /**
     * Logout — invalidate refresh token
     */
    logout(userId: string, req?: any): Promise<void>;
    /**
     * Refresh the access token using a valid refresh token
     * Implements token rotation: old refresh token is invalidated
     */
    refreshToken(refreshToken: string): Promise<TokenPair>;
    /**
     * Change password for authenticated user
     */
    changePassword(userId: string, currentPassword: string, newPassword: string): Promise<void>;
    /**
     * Initiate forgot password flow
     * Generates reset token and stores it (in production, send email with reset link)
     */
    forgotPassword(email: string): Promise<string>;
    /**
     * Reset password using token
     */
    resetPassword(token: string, newPassword: string): Promise<void>;
    /**
     * Get user profile (without sensitive data)
     */
    getProfile(userId: string): Promise<Partial<User>>;
    /**
     * Update user profile
     */
    updateProfile(userId: string, data: {
        name?: string;
        phone?: string | null;
        company?: string | null;
    }): Promise<Partial<User>>;
    /**
     * Generate JWT access and refresh token pair
     */
    private generateTokenPair;
    /**
     * Log user activity
     */
    private logActivity;
}
export declare const authService: AuthService;
export {};
//# sourceMappingURL=auth.service.d.ts.map