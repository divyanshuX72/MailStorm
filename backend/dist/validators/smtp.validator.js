"use strict";
/**
 * SMTP Validators — Zod Schemas
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.testSmtpSchema = exports.updateSmtpSchema = exports.createSmtpSchema = void 0;
const zod_1 = require("zod");
exports.createSmtpSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Name is required').max(100).trim(),
    host: zod_1.z.string().min(1, 'Host is required').max(255).trim(),
    port: zod_1.z.number().int().min(1).max(65535),
    username: zod_1.z.string().min(1, 'Username is required').max(255).trim(),
    password: zod_1.z.string().min(1, 'Password is required'),
    encryption: zod_1.z.enum(['SSL', 'TLS', 'NONE']).default('TLS'),
    fromEmail: zod_1.z.string().email('Invalid from email').max(255).trim(),
    fromName: zod_1.z.string().min(1, 'From name is required').max(100).trim(),
    provider: zod_1.z.enum(['GMAIL', 'OUTLOOK', 'ZOHO', 'OFFICE365', 'CUSTOM']).default('CUSTOM'),
    maxPerHour: zod_1.z.number().int().min(1).max(10000).optional(),
    maxPerDay: zod_1.z.number().int().min(1).max(100000).optional(),
});
exports.updateSmtpSchema = exports.createSmtpSchema.partial().omit({ password: true }).extend({
    password: zod_1.z.string().optional(), // Password is optional on update
});
exports.testSmtpSchema = zod_1.z.object({
    testEmail: zod_1.z.string().email('Invalid test email address').trim(),
});
//# sourceMappingURL=smtp.validator.js.map