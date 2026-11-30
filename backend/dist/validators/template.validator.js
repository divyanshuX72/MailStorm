"use strict";
/**
 * Template Validators — Zod Schemas
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.previewTemplateSchema = exports.updateTemplateSchema = exports.createTemplateSchema = void 0;
const zod_1 = require("zod");
exports.createTemplateSchema = zod_1.z.object({
    name: zod_1.z.string().min(1, 'Name is required').max(200).trim(),
    subject: zod_1.z.string().min(1, 'Subject is required').max(500).trim(),
    htmlContent: zod_1.z.string().optional().nullable(),
    textContent: zod_1.z.string().optional().nullable(),
    type: zod_1.z.enum(['HTML', 'PLAIN']).default('HTML'),
    variables: zod_1.z.array(zod_1.z.string()).optional(),
});
exports.updateTemplateSchema = exports.createTemplateSchema.partial();
exports.previewTemplateSchema = zod_1.z.object({
    htmlContent: zod_1.z.string().optional(),
    textContent: zod_1.z.string().optional(),
    variables: zod_1.z.record(zod_1.z.string()).optional(),
});
//# sourceMappingURL=template.validator.js.map