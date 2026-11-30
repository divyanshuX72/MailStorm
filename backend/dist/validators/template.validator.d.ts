/**
 * Template Validators — Zod Schemas
 */
import { z } from 'zod';
export declare const createTemplateSchema: z.ZodObject<{
    name: z.ZodString;
    subject: z.ZodString;
    htmlContent: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    textContent: z.ZodNullable<z.ZodOptional<z.ZodString>>;
    type: z.ZodDefault<z.ZodEnum<["HTML", "PLAIN"]>>;
    variables: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    type: "HTML" | "PLAIN";
    name: string;
    subject: string;
    htmlContent?: string | null | undefined;
    textContent?: string | null | undefined;
    variables?: string[] | undefined;
}, {
    name: string;
    subject: string;
    type?: "HTML" | "PLAIN" | undefined;
    htmlContent?: string | null | undefined;
    textContent?: string | null | undefined;
    variables?: string[] | undefined;
}>;
export declare const updateTemplateSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    subject: z.ZodOptional<z.ZodString>;
    htmlContent: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    textContent: z.ZodOptional<z.ZodNullable<z.ZodOptional<z.ZodString>>>;
    type: z.ZodOptional<z.ZodDefault<z.ZodEnum<["HTML", "PLAIN"]>>>;
    variables: z.ZodOptional<z.ZodOptional<z.ZodArray<z.ZodString, "many">>>;
}, "strip", z.ZodTypeAny, {
    type?: "HTML" | "PLAIN" | undefined;
    name?: string | undefined;
    subject?: string | undefined;
    htmlContent?: string | null | undefined;
    textContent?: string | null | undefined;
    variables?: string[] | undefined;
}, {
    type?: "HTML" | "PLAIN" | undefined;
    name?: string | undefined;
    subject?: string | undefined;
    htmlContent?: string | null | undefined;
    textContent?: string | null | undefined;
    variables?: string[] | undefined;
}>;
export declare const previewTemplateSchema: z.ZodObject<{
    htmlContent: z.ZodOptional<z.ZodString>;
    textContent: z.ZodOptional<z.ZodString>;
    variables: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    htmlContent?: string | undefined;
    textContent?: string | undefined;
    variables?: Record<string, string> | undefined;
}, {
    htmlContent?: string | undefined;
    textContent?: string | undefined;
    variables?: Record<string, string> | undefined;
}>;
//# sourceMappingURL=template.validator.d.ts.map