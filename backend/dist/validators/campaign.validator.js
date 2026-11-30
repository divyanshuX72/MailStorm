"use strict";
/**
 * Campaign Validators — Zod Schemas
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCampaignSchema = exports.createCampaignSchema = void 0;
const zod_1 = require("zod");
exports.createCampaignSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Campaign name is required').max(200).trim(),
    subject: zod_1.z.string().min(1, 'Subject is required').max(500).trim(),
    smtpAccountId: zod_1.z.string().uuid('Invalid SMTP account ID'),
    templateId: zod_1.z.string().uuid('Invalid template ID'),
    contactGroup: zod_1.z.string().max(100).optional().nullable(),
    contactIds: zod_1.z.array(zod_1.z.string().uuid()).optional(),
    scheduledAt: zod_1.z.string().datetime().optional().nullable(),
    batchSize: zod_1.z.number().int().min(1).max(500).optional(),
    delayMs: zod_1.z.number().int().min(100).max(60000).optional(),
    retryAttempts: zod_1.z.number().int().min(0).max(5).optional(),
});
exports.updateCampaignSchema = exports.createCampaignSchema.partial();
//# sourceMappingURL=campaign.validator.js.map