/**
 * User Repository — Database Access Layer
 * All user-related database operations
 */
import { Prisma, User } from '@prisma/client';
export declare class UserRepository {
    /**
     * Create a new user
     */
    create(data: Prisma.UserCreateInput): Promise<User>;
    /**
     * Find user by ID
     */
    findById(id: string): Promise<User | null>;
    /**
     * Find user by email
     */
    findByEmail(email: string): Promise<User | null>;
    /**
     * Find user by reset token
     */
    findByResetToken(resetToken: string): Promise<User | null>;
    /**
     * Update user
     */
    update(id: string, data: Prisma.UserUpdateInput): Promise<User>;
    /**
     * Update refresh token
     */
    updateRefreshToken(id: string, refreshToken: string | null): Promise<User>;
    /**
     * Set reset password token
     */
    setResetToken(id: string, resetToken: string, resetTokenExp: Date): Promise<User>;
    /**
     * Clear reset token after successful password reset
     */
    clearResetToken(id: string): Promise<User>;
    /**
     * Update last login timestamp
     */
    updateLastLogin(id: string): Promise<User>;
    /**
     * Get all users with pagination (Admin only)
     */
    findAll(params: {
        skip: number;
        take: number;
        where?: Prisma.UserWhereInput;
        orderBy?: Prisma.UserOrderByWithRelationInput;
    }): Promise<{
        users: {
            name: string;
            id: string;
            email: string;
            role: import(".prisma/client").$Enums.UserRole;
            avatar: string | null;
            phone: string | null;
            company: string | null;
            isActive: boolean;
            lastLoginAt: Date | null;
            createdAt: Date;
            updatedAt: Date;
        }[];
        total: number;
    }>;
    /**
     * Delete user
     */
    delete(id: string): Promise<User>;
    /**
     * Count users
     */
    count(where?: Prisma.UserWhereInput): Promise<number>;
}
export declare const userRepository: UserRepository;
//# sourceMappingURL=user.repository.d.ts.map