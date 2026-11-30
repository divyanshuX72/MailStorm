/**
 * Campaign Validators — Zod Schemas
 */
import { z } from 'zod';
export declare const createCampaignSchema: z.ZodObject<{
    name: z.ZodString;
    subject: z.ZodString;
    smtpAccountId: z.ZodString;
    templateId: z.ZodString;
    contactGroup: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    contactIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    scheduledAt: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    batchSize: z.ZodOptional<z.ZodNumber>;
    delayMs: z.ZodOptional<z.ZodNumber>;
    retryAttempts: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    name: string;
    subject: string;
    smtpAccountId: string;
    templateId: string;
    scheduledAt?: string | null | undefined;
    batchSize?: number | undefined;
    delayMs?: number | undefined;
    retryAttempts?: number | undefined;
    contactGroup?: string | null | undefined;
    contactIds?: string[] | undefined;
}, {
    name: string;
    subject: string;
    smtpAccountId: string;
    templateId: string;
    scheduledAt?: string | null | undefined;
    batchSize?: number | undefined;
    delayMs?: number | undefined;
    retryAttempts?: number | undefined;
    contactGroup?: string | null | undefined;
    contactIds?: string[] | undefined;
}>;
export declare const updateCampaignSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    subject: z.ZodOptional<z.ZodString>;
    smtpAccountId: z.ZodOptional<z.ZodString>;
    templateId: z.ZodOptional<z.ZodString>;
    contactGroup: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    contactIds: z.ZodOptional<z.ZodOptional<z.ZodArray<z.ZodString, "many">>>;
    scheduledAt: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    batchSize: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    delayMs: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    retryAttempts: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    subject?: string | undefined;
    scheduledAt?: string | null | undefined;
    batchSize?: number | undefined;
    delayMs?: number | undefined;
    retryAttempts?: number | undefined;
    contactGroup?: string | null | undefined;
    smtpAccountId?: string | undefined;
    templateId?: string | undefined;
    contactIds?: string[] | undefined;
}, {
    name?: string | undefined;
    subject?: string | undefined;
    scheduledAt?: string | null | undefined;
    batchSize?: number | undefined;
    delayMs?: number | undefined;
    retryAttempts?: number | undefined;
    contactGroup?: string | null | undefined;
    smtpAccountId?: string | undefined;
    templateId?: string | undefined;
    contactIds?: string[] | undefined;
}>;
//# sourceMappingURL=campaign.validator.d.ts.map