"use strict";
/**
 * Role-Based Access Control Middleware
 * Restricts access based on user roles (ADMIN, USER)
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAdmin = void 0;
exports.requireRole = requireRole;
exports.requireOwnership = requireOwnership;
const helpers_1 = require("../utils/helpers");
/**
 * Create a middleware that requires specific role(s)
 * Usage: requireRole('ADMIN') or requireRole('ADMIN', 'USER')
 */
function requireRole(...roles) {
    return (req, _res, next) => {
        if (!req.user) {
            return next(new helpers_1.AppError('Authentication required', 401));
        }
        if (!roles.includes(req.user.role)) {
            return next(new helpers_1.AppError(`Access denied. Required role(s): ${roles.join(', ')}`, 403));
        }
        next();
    };
}
/**
 * Middleware to check if user is an admin
 */
exports.requireAdmin = requireRole('ADMIN');
/**
 * Middleware to ensure the user can only access their own resources
 * Compares req.params.userId with the authenticated user's ID
 */
function requireOwnership(req, _res, next) {
    if (!req.user) {
        return next(new helpers_1.AppError('Authentication required', 401));
    }
    // Admins can access any resource
    if (req.user.role === 'ADMIN') {
        return next();
    }
    const resourceUserId = req.params.userId;
    if (resourceUserId && resourceUserId !== req.user.userId) {
        return next(new helpers_1.AppError('Access denied. You can only access your own resources.', 403));
    }
    next();
}
//# sourceMappingURL=role.middleware.js.map