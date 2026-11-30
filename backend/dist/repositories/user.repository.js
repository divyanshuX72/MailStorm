"use strict";
/**
 * User Repository — Database Access Layer
 * All user-related database operations
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRepository = exports.UserRepository = void 0;
const database_1 = __importDefault(require("../config/database"));
class UserRepository {
    /**
     * Create a new user
     */
    async create(data) {
        return database_1.default.user.create({ data });
    }
    /**
     * Find user by ID
     */
    async findById(id) {
        return database_1.default.user.findUnique({ where: { id } });
    }
    /**
     * Find user by email
     */
    async findByEmail(email) {
        return database_1.default.user.findUnique({ where: { email } });
    }
    /**
     * Find user by reset token
     */
    async findByResetToken(resetToken) {
        return database_1.default.user.findFirst({
            where: {
                resetToken,
                resetTokenExp: { gt: new Date() },
            },
        });
    }
    /**
     * Update user
     */
    async update(id, data) {
        return database_1.default.user.update({ where: { id }, data });
    }
    /**
     * Update refresh token
     */
    async updateRefreshToken(id, refreshToken) {
        return database_1.default.user.update({
            where: { id },
            data: { refreshToken },
        });
    }
    /**
     * Set reset password token
     */
    async setResetToken(id, resetToken, resetTokenExp) {
        return database_1.default.user.update({
            where: { id },
            data: { resetToken, resetTokenExp },
        });
    }
    /**
     * Clear reset token after successful password reset
     */
    async clearResetToken(id) {
        return database_1.default.user.update({
            where: { id },
            data: { resetToken: null, resetTokenExp: null },
        });
    }
    /**
     * Update last login timestamp
     */
    async updateLastLogin(id) {
        return database_1.default.user.update({
            where: { id },
            data: { lastLoginAt: new Date() },
        });
    }
    /**
     * Get all users with pagination (Admin only)
     */
    async findAll(params) {
        const [users, total] = await Promise.all([
            database_1.default.user.findMany({
                skip: params.skip,
                take: params.take,
                where: params.where,
                orderBy: params.orderBy,
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    avatar: true,
                    phone: true,
                    company: true,
                    isActive: true,
                    lastLoginAt: true,
                    createdAt: true,
                    updatedAt: true,
                    // Exclude password and tokens
                },
            }),
            database_1.default.user.count({ where: params.where }),
        ]);
        return { users, total };
    }
    /**
     * Delete user
     */
    async delete(id) {
        return database_1.default.user.delete({ where: { id } });
    }
    /**
     * Count users
     */
    async count(where) {
        return database_1.default.user.count({ where });
    }
}
exports.UserRepository = UserRepository;
exports.userRepository = new UserRepository();
//# sourceMappingURL=user.repository.js.map