"use strict";
/**
 * Utility Helpers
 * Common functions used across the application
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppError = void 0;
exports.sendSuccess = sendSuccess;
exports.sendError = sendError;
exports.isValidEmail = isValidEmail;
exports.generateResetToken = generateResetToken;
exports.calculateSuccessRate = calculateSuccessRate;
exports.sanitizeHtml = sanitizeHtml;
exports.parseJsonSafe = parseJsonSafe;
exports.replaceTemplateVariables = replaceTemplateVariables;
exports.formatBytes = formatBytes;
exports.delay = delay;
exports.getClientIp = getClientIp;
/**
 * Send a standardized success response
 */
function sendSuccess(res, data, message = 'Success', statusCode = 200) {
    const response = {
        success: true,
        message,
        data,
    };
    res.status(statusCode).json(response);
}
/**
 * Send a standardized error response
 */
function sendError(res, message, statusCode = 500, errors) {
    const response = {
        success: false,
        message,
        errors,
    };
    res.status(statusCode).json(response);
}
/**
 * Custom application error class with HTTP status code
 */
class AppError extends Error {
    statusCode;
    isOperational;
    constructor(message, statusCode = 500, isOperational = true) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = isOperational;
        Object.setPrototypeOf(this, AppError.prototype);
        Error.captureStackTrace(this, this.constructor);
    }
}
exports.AppError = AppError;
/**
 * Validate email format
 */
function isValidEmail(email) {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
}
/**
 * Generate a random token for password reset
 */
function generateResetToken() {
    const crypto = require('crypto');
    return crypto.randomBytes(32).toString('hex');
}
/**
 * Calculate success rate percentage
 */
function calculateSuccessRate(sent, total) {
    if (total === 0)
        return 0;
    return Math.round((sent / total) * 100 * 100) / 100;
}
/**
 * Sanitize HTML content to prevent XSS
 */
function sanitizeHtml(html) {
    return html
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/on\w+="[^"]*"/gi, '')
        .replace(/on\w+='[^']*'/gi, '')
        .replace(/javascript:/gi, '');
}
/**
 * Parse JSON string safely
 */
function parseJsonSafe(str, fallback) {
    if (!str)
        return fallback;
    try {
        return JSON.parse(str);
    }
    catch {
        return fallback;
    }
}
/**
 * Replace template variables with actual values
 */
function replaceTemplateVariables(template, variables) {
    let result = template;
    for (const [key, value] of Object.entries(variables)) {
        const regex = new RegExp(`\\{\\{${key}\\}\\}`, 'g');
        result = result.replace(regex, value || '');
    }
    return result;
}
/**
 * Format bytes to human-readable size
 */
function formatBytes(bytes, decimals = 2) {
    if (bytes === 0)
        return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}
/**
 * Delay execution for a given number of milliseconds
 */
function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
/**
 * Get client IP address from request
 */
function getClientIp(req) {
    return (req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
        req.connection?.remoteAddress ||
        req.socket?.remoteAddress ||
        'unknown');
}
//# sourceMappingURL=helpers.js.map