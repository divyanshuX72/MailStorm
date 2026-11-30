"use strict";
/**
 * Rate Limiter Middleware
 * Protects against brute-force and DDoS attacks
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadLimiter = exports.emailLimiter = exports.authLimiter = exports.generalLimiter = void 0;
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const constants_1 = require("../utils/constants");
/**
 * General API rate limiter — 100 requests per 15 minutes
 */
exports.generalLimiter = (0, express_rate_limit_1.default)({
    windowMs: constants_1.RATE_LIMITS.GENERAL.windowMs,
    max: constants_1.RATE_LIMITS.GENERAL.max,
    message: {
        success: false,
        message: 'Too many requests. Please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});
/**
 * Authentication rate limiter — 10 requests per 15 minutes
 * Protects login, register, and password reset endpoints
 */
exports.authLimiter = (0, express_rate_limit_1.default)({
    windowMs: constants_1.RATE_LIMITS.AUTH.windowMs,
    max: constants_1.RATE_LIMITS.AUTH.max,
    message: {
        success: false,
        message: 'Too many authentication attempts. Please try again in 15 minutes.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: false,
});
/**
 * Email sending rate limiter — 20 requests per hour
 * Protects campaign start and test email endpoints
 */
exports.emailLimiter = (0, express_rate_limit_1.default)({
    windowMs: constants_1.RATE_LIMITS.EMAIL.windowMs,
    max: constants_1.RATE_LIMITS.EMAIL.max,
    message: {
        success: false,
        message: 'Too many email requests. Please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});
/**
 * File upload rate limiter — 30 requests per 15 minutes
 */
exports.uploadLimiter = (0, express_rate_limit_1.default)({
    windowMs: constants_1.RATE_LIMITS.UPLOAD.windowMs,
    max: constants_1.RATE_LIMITS.UPLOAD.max,
    message: {
        success: false,
        message: 'Too many upload requests. Please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
});
//# sourceMappingURL=rateLimiter.middleware.js.map