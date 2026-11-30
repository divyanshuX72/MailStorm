/**
 * Email Service — Nodemailer Engine
 * Handles sending individual emails with retry logic and connection pooling
 */
import { Contact, SmtpAccount, Template } from '@prisma/client';
interface SendEmailOptions {
    to: string;
    subject: string;
    html?: string;
    text?: string;
    from?: string;
    fromName?: string;
    attachments?: Array<{
        filename: string;
        path: string;
    }>;
}
interface SendResult {
    success: boolean;
    messageId?: string;
    error?: string;
}
declare class EmailService {
    private transporterCache;
    /**
     * Send a single email using a specific SMTP account
     */
    sendEmail(smtpId: string, options: SendEmailOptions): Promise<SendResult>;
    /**
     * Send personalized email to a contact using a template
     */
    sendPersonalizedEmail(smtpAccount: SmtpAccount, template: Template, contact: Contact, subject: string, attachments?: Array<{
        filename: string;
        path: string;
    }>): Promise<SendResult>;
    /**
     * Send email with retry logic
     */
    sendWithRetry(smtpId: string, options: SendEmailOptions, maxRetries?: number): Promise<SendResult>;
    /**
     * Get or create a cached transporter for an SMTP account
     */
    private getOrCreateTransporter;
    /**
     * Clear transporter cache (useful when SMTP settings change)
     */
    clearCache(smtpId?: string): void;
}
export declare const emailService: EmailService;
export {};
//# sourceMappingURL=email.service.d.ts.map