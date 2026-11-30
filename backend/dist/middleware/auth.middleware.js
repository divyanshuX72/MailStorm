"use strict";
/**
 * Authentication Middleware
 * Verifies JWT access tokens and injects user data into requests
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
exports.optionalAuth = optionalAuth;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const helpers_1 = require("../utils/helpers");
/**
 * Verify the access token from the Authorization header
 * Format: Bearer <token>
 */
function authenticate(req, _res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new helpers_1.AppError('Access token is required', 401);
        }
        const token = authHeader.split(' ')[1];
        if (!token) {
            throw new helpers_1.AppError('Access token is required', 401);
        }
        const decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_ACCESS_SECRET);
        req.user = {
            userId: decoded.userId,
            email: decoded.email,
            role: decoded.role,
        };
        next();
    }
    catch (error) {
        if (error instanceof helpers_1.AppError) {
            next(error);
        }
        else if (error instanceof jsonwebtoken_1.default.TokenExpiredError) {
            next(new helpers_1.AppError('Access token has expired', 401));
        }
        else if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            next(new helpers_1.AppError('Invalid access token', 401));
        }
        else {
            next(new helpers_1.AppError('Authentication failed', 401));
        }
    }
}
/**
 * Optional authentication — doesn't fail if no token present
 * Useful for endpoints that work for both authenticated and anonymous users
 */
function optionalAuth(req, _res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (authHeader?.startsWith('Bearer ')) {
            const token = authHeader.split(' ')[1];
            if (token) {
                const decoded = jsonwebtoken_1.default.verify(token, env_1.env.JWT_ACCESS_SECRET);
                req.user = {
                    userId: decoded.userId,
                    email: decoded.email,
                    role: decoded.role,
                };
            }
        }
        next();
    }
    catch {
        // Silently continue without auth
        next();
    }
}
//# sourceMappingURL=auth.middleware.js.map