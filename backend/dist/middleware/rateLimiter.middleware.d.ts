/**
 * Rate Limiter Middleware
 * Protects against brute-force and DDoS attacks
 */
/**
 * General API rate limiter — 100 requests per 15 minutes
 */
export declare const generalLimiter: import("express-rate-limit").RateLimitRequestHandler;
/**
 * Authentication rate limiter — 10 requests per 15 minutes
 * Protects login, register, and password reset endpoints
 */
export declare const authLimiter: import("express-rate-limit").RateLimitRequestHandler;
/**
 * Email sending rate limiter — 20 requests per hour
 * Protects campaign start and test email endpoints
 */
export declare const emailLimiter: import("express-rate-limit").RateLimitRequestHandler;
/**
 * File upload rate limiter — 30 requests per 15 minutes
 */
export declare const uploadLimiter: import("express-rate-limit").RateLimitRequestHandler;
//# sourceMappingURL=rateLimiter.middleware.d.ts.map