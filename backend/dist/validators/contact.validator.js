"use strict";
/**
 * Contact Validators — Zod Schemas
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.contactQuerySchema = exports.bulkDeleteSchema = exports.updateContactSchema = exports.createContactSchema = void 0;
const zod_1 = require("zod");
exports.createContactSchema = zod_1.z.object({
    email: zod_1.z.string().email('Invalid email address').max(255).toLowerCase().trim(),
    firstName: zod_1.z.string().max(100).trim().optional().nullable(),
    lastName: zod_1.z.string().max(100).trim().optional().nullable(),
    company: zod_1.z.string().max(100).trim().optional().nullable(),
    phone: zod_1.z.string().max(20).trim().optional().nullable(),
    tags: zod_1.z.array(zod_1.z.string().max(50)).optional(),
    groupName: zod_1.z.string().max(100).trim().optional().nullable(),
});
exports.updateContactSchema = exports.createContactSchema.partial();
exports.bulkDeleteSchema = zod_1.z.object({
    ids: zod_1.z.array(zod_1.z.string().uuid()).min(1, 'At least one contact ID is required'),
});
exports.contactQuerySchema = zod_1.z.object({
    page: zod_1.z.string().optional(),
    limit: zod_1.z.string().optional(),
    search: zod_1.z.string().optional(),
    groupName: zod_1.z.string().optional(),
    status: zod_1.z.enum(['ACTIVE', 'INACTIVE', 'BOUNCED', 'UNSUBSCRIBED']).optional(),
    tag: zod_1.z.string().optional(),
    sortBy: zod_1.z.string().optional(),
    sortOrder: zod_1.z.enum(['asc', 'desc']).optional(),
});
//# sourceMappingURL=contact.validator.js.map