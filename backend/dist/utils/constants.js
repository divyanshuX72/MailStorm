"use strict";
/**
 * Application Constants
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.RATE_LIMITS = exports.TEMPLATE_VARIABLES = exports.ENTITY = exports.ACTIVITY = exports.FILE = exports.CAMPAIGN = exports.SMTP_PRESETS = exports.JWT = exports.PAGINATION = void 0;
// Pagination defaults
exports.PAGINATION = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
};
// JWT configuration
exports.JWT = {
    ACCESS_TOKEN_COOKIE: 'access_token',
    REFRESH_TOKEN_COOKIE: 'refresh_token',
};
// SMTP Provider presets
exports.SMTP_PRESETS = {
    GMAIL: { host: 'smtp.gmail.com', port: 587, encryption: 'TLS' },
    OUTLOOK: { host: 'smtp.office365.com', port: 587, encryption: 'TLS' },
    ZOHO: { host: 'smtp.zoho.com', port: 465, encryption: 'SSL' },
    OFFICE365: { host: 'smtp.office365.com', port: 587, encryption: 'TLS' },
    CUSTOM: { host: '', port: 587, encryption: 'TLS' },
};
// Campaign constants
exports.CAMPAIGN = {
    MIN_BATCH_SIZE: 1,
    MAX_BATCH_SIZE: 500,
    MIN_DELAY_MS: 100,
    MAX_DELAY_MS: 60000,
    DEFAULT_BATCH_SIZE: 50,
    DEFAULT_DELAY_MS: 1000,
    MAX_RETRY: 3,
};
// File upload limits
exports.FILE = {
    MAX_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_IMPORT_TYPES: ['.csv', '.xlsx', '.xls'],
    ALLOWED_ATTACHMENT_TYPES: ['.pdf', '.jpg', '.jpeg', '.png', '.gif', '.webp', '.docx', '.zip'],
    ALLOWED_AVATAR_TYPES: ['.jpg', '.jpeg', '.png', '.webp'],
};
// Activity log actions
exports.ACTIVITY = {
    LOGIN: 'LOGIN',
    LOGOUT: 'LOGOUT',
    REGISTER: 'REGISTER',
    CREATE: 'CREATE',
    UPDATE: 'UPDATE',
    DELETE: 'DELETE',
    IMPORT: 'IMPORT',
    EXPORT: 'EXPORT',
    SEND: 'SEND',
    PAUSE: 'PAUSE',
    RESUME: 'RESUME',
    CANCEL: 'CANCEL',
    TEST: 'TEST',
};
// Entity names for activity logs
exports.ENTITY = {
    USER: 'User',
    SMTP: 'SmtpAccount',
    CONTACT: 'Contact',
    TEMPLATE: 'Template',
    CAMPAIGN: 'Campaign',
    SETTING: 'Setting',
};
// Email template variables
exports.TEMPLATE_VARIABLES = [
    '{{name}}',
    '{{firstName}}',
    '{{lastName}}',
    '{{email}}',
    '{{company}}',
    '{{phone}}',
    '{{unsubscribeLink}}',
];
// Rate limit tiers
exports.RATE_LIMITS = {
    GENERAL: { windowMs: 15 * 60 * 1000, max: 100 },
    AUTH: { windowMs: 15 * 60 * 1000, max: 10 },
    EMAIL: { windowMs: 60 * 60 * 1000, max: 20 },
    UPLOAD: { windowMs: 15 * 60 * 1000, max: 30 },
};
//# sourceMappingURL=constants.js.map