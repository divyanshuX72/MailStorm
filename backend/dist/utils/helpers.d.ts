/**
 * Utility Helpers
 * Common functions used across the application
 */
import { Response } from 'express';
/**
 * Send a standardized success response
 */
export declare function sendSuccess<T>(res: Response, data: T, message?: string, statusCode?: number): void;
/**
 * Send a standardized error response
 */
export declare function sendError(res: Response, message: string, statusCode?: number, errors?: unknown): void;
/**
 * Custom application error class with HTTP status code
 */
export declare class AppError extends Error {
    readonly statusCode: number;
    readonly isOperational: boolean;
    constructor(message: string, statusCode?: number, isOperational?: boolean);
}
/**
 * Validate email format
 */
export declare function isValidEmail(email: string): boolean;
/**
 * Generate a random token for password reset
 */
export declare function generateResetToken(): string;
/**
 * Calculate success rate percentage
 */
export declare function calculateSuccessRate(sent: number, total: number): number;
/**
 * Sanitize HTML content to prevent XSS
 */
export declare function sanitizeHtml(html: string): string;
/**
 * Parse JSON string safely
 */
export declare function parseJsonSafe<T>(str: string | null | undefined, fallback: T): T;
/**
 * Replace template variables with actual values
 */
export declare function replaceTemplateVariables(template: string, variables: Record<string, string>): string;
/**
 * Format bytes to human-readable size
 */
export declare function formatBytes(bytes: number, decimals?: number): string;
/**
 * Delay execution for a given number of milliseconds
 */
export declare function delay(ms: number): Promise<void>;
/**
 * Get client IP address from request
 */
export declare function getClientIp(req: any): string;
//# sourceMappingURL=helpers.d.ts.map