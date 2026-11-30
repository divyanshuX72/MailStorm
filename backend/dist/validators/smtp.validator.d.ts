/**
 * SMTP Validators — Zod Schemas
 */
import { z } from 'zod';
export declare const createSmtpSchema: z.ZodObject<{
    name: z.ZodString;
    host: z.ZodString;
    port: z.ZodNumber;
    username: z.ZodString;
    password: z.ZodString;
    encryption: z.ZodDefault<z.ZodEnum<["SSL", "TLS", "NONE"]>>;
    fromEmail: z.ZodString;
    fromName: z.ZodString;
    provider: z.ZodDefault<z.ZodEnum<["GMAIL", "OUTLOOK", "ZOHO", "OFFICE365", "CUSTOM"]>>;
    maxPerHour: z.ZodOptional<z.ZodNumber>;
    maxPerDay: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    name: string;
    password: string;
    host: string;
    port: number;
    username: string;
    encryption: "TLS" | "SSL" | "NONE";
    fromEmail: string;
    fromName: string;
    provider: "GMAIL" | "OUTLOOK" | "ZOHO" | "OFFICE365" | "CUSTOM";
    maxPerHour?: number | undefined;
    maxPerDay?: number | undefined;
}, {
    name: string;
    password: string;
    host: string;
    port: number;
    username: string;
    fromEmail: string;
    fromName: string;
    encryption?: "TLS" | "SSL" | "NONE" | undefined;
    provider?: "GMAIL" | "OUTLOOK" | "ZOHO" | "OFFICE365" | "CUSTOM" | undefined;
    maxPerHour?: number | undefined;
    maxPerDay?: number | undefined;
}>;
export declare const updateSmtpSchema: z.ZodObject<Omit<{
    name: z.ZodOptional<z.ZodString>;
    host: z.ZodOptional<z.ZodString>;
    port: z.ZodOptional<z.ZodNumber>;
    username: z.ZodOptional<z.ZodString>;
    password: z.ZodOptional<z.ZodString>;
    encryption: z.ZodOptional<z.ZodDefault<z.ZodEnum<["SSL", "TLS", "NONE"]>>>;
    fromEmail: z.ZodOptional<z.ZodString>;
    fromName: z.ZodOptional<z.ZodString>;
    provider: z.ZodOptional<z.ZodDefault<z.ZodEnum<["GMAIL", "OUTLOOK", "ZOHO", "OFFICE365", "CUSTOM"]>>>;
    maxPerHour: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    maxPerDay: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
}, "password"> & {
    password: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    password?: string | undefined;
    host?: string | undefined;
    port?: number | undefined;
    username?: string | undefined;
    encryption?: "TLS" | "SSL" | "NONE" | undefined;
    fromEmail?: string | undefined;
    fromName?: string | undefined;
    provider?: "GMAIL" | "OUTLOOK" | "ZOHO" | "OFFICE365" | "CUSTOM" | undefined;
    maxPerHour?: number | undefined;
    maxPerDay?: number | undefined;
}, {
    name?: string | undefined;
    password?: string | undefined;
    host?: string | undefined;
    port?: number | undefined;
    username?: string | undefined;
    encryption?: "TLS" | "SSL" | "NONE" | undefined;
    fromEmail?: string | undefined;
    fromName?: string | undefined;
    provider?: "GMAIL" | "OUTLOOK" | "ZOHO" | "OFFICE365" | "CUSTOM" | undefined;
    maxPerHour?: number | undefined;
    maxPerDay?: number | undefined;
}>;
export declare const testSmtpSchema: z.ZodObject<{
    testEmail: z.ZodString;
}, "strip", z.ZodTypeAny, {
    testEmail: string;
}, {
    testEmail: string;
}>;
//# sourceMappingURL=smtp.validator.d.ts.map