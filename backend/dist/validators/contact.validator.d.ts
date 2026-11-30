/**
 * Contact Validators — Zod Schemas
 */
import { z } from 'zod';
export declare const createContactSchema: z.ZodObject<{
    email: z.ZodString;
    firstName: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    lastName: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    company: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    phone: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    groupName: z.ZodNullable<z.ZodOptional<z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    email: string;
    phone?: string | null | undefined;
    company?: string | null | undefined;
    firstName?: string | null | undefined;
    lastName?: string | null | undefined;
    tags?: string[] | undefined;
    groupName?: string | null | undefined;
}, {
    email: string;
    phone?: string | null | undefined;
    company?: string | null | undefined;
    firstName?: string | null | undefined;
    lastName?: string | null | undefined;
    tags?: string[] | undefined;
    groupName?: string | null | undefined;
}>;
export declare const updateContactSchema: z.ZodObject<{
    email: z.ZodOptional<z.ZodString>;
    firstName: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    lastName: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    company: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    phone: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    tags: z.ZodOptional<z.ZodOptional<z.ZodArray<z.ZodString, "many">>>;
    groupName: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
}, "strip", z.ZodTypeAny, {
    email?: string | undefined;
    phone?: string | null | undefined;
    company?: string | null | undefined;
    firstName?: string | null | undefined;
    lastName?: string | null | undefined;
    tags?: string[] | undefined;
    groupName?: string | null | undefined;
}, {
    email?: string | undefined;
    phone?: string | null | undefined;
    company?: string | null | undefined;
    firstName?: string | null | undefined;
    lastName?: string | null | undefined;
    tags?: string[] | undefined;
    groupName?: string | null | undefined;
}>;
export declare const bulkDeleteSchema: z.ZodObject<{
    ids: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    ids: string[];
}, {
    ids: string[];
}>;
export declare const contactQuerySchema: z.ZodObject<{
    page: z.ZodOptional<z.ZodString>;
    limit: z.ZodOptional<z.ZodString>;
    search: z.ZodOptional<z.ZodString>;
    groupName: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodEnum<["ACTIVE", "INACTIVE", "BOUNCED", "UNSUBSCRIBED"]>>;
    tag: z.ZodOptional<z.ZodString>;
    sortBy: z.ZodOptional<z.ZodString>;
    sortOrder: z.ZodOptional<z.ZodEnum<["asc", "desc"]>>;
}, "strip", z.ZodTypeAny, {
    status?: "ACTIVE" | "INACTIVE" | "BOUNCED" | "UNSUBSCRIBED" | undefined;
    limit?: string | undefined;
    search?: string | undefined;
    groupName?: string | undefined;
    page?: string | undefined;
    tag?: string | undefined;
    sortBy?: string | undefined;
    sortOrder?: "asc" | "desc" | undefined;
}, {
    status?: "ACTIVE" | "INACTIVE" | "BOUNCED" | "UNSUBSCRIBED" | undefined;
    limit?: string | undefined;
    search?: string | undefined;
    groupName?: string | undefined;
    page?: string | undefined;
    tag?: string | undefined;
    sortBy?: string | undefined;
    sortOrder?: "asc" | "desc" | undefined;
}>;
//# sourceMappingURL=contact.validator.d.ts.map