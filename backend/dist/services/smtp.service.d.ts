/**
 * SMTP Service — Business Logic
 * Manages SMTP accounts, connection testing, and provider presets
 */
import nodemailer from 'nodemailer';
import { SmtpInput, SmtpTestResult } from '../types';
import { SmtpAccount } from '@prisma/client';
declare class SmtpService {
    /**
     * Create a new SMTP account
     */
    create(userId: string, input: SmtpInput): Promise<Omit<SmtpAccount, 'encryptedPassword'>>;
    /**
     * Get all SMTP accounts for a user
     */
    getAll(userId: string): Promise<Omit<SmtpAccount, 'encryptedPassword'>[]>;
    /**
     * Get a single SMTP account by ID
     */
    getById(id: string, userId: string): Promise<Omit<SmtpAccount, 'encryptedPassword'>>;
    /**
     * Update an SMTP account
     */
    update(id: string, userId: string, input: Partial<SmtpInput>): Promise<Omit<SmtpAccount, 'encryptedPassword'>>;
    /**
     * Delete an SMTP account
     */
    delete(id: string, userId: string): Promise<void>;
    /**
     * Test SMTP connection by sending a test email
     */
    testConnection(id: string, userId: string, testEmail: string): Promise<SmtpTestResult>;
    /**
     * Set an SMTP account as default
     */
    setDefault(id: string, userId: string): Promise<void>;
    /**
     * Toggle enable/disable for an SMTP account
     */
    toggleEnabled(id: string, userId: string): Promise<boolean>;
    /**
     * Get SMTP provider presets
     */
    getProviderPresets(): {
        readonly GMAIL: {
            readonly host: "smtp.gmail.com";
            readonly port: 587;
            readonly encryption: "TLS";
        };
        readonly OUTLOOK: {
            readonly host: "smtp.office365.com";
            readonly port: 587;
            readonly encryption: "TLS";
        };
        readonly ZOHO: {
            readonly host: "smtp.zoho.com";
            readonly port: 465;
            readonly encryption: "SSL";
        };
        readonly OFFICE365: {
            readonly host: "smtp.office365.com";
            readonly port: 587;
            readonly encryption: "TLS";
        };
        readonly CUSTOM: {
            readonly host: "";
            readonly port: 587;
            readonly encryption: "TLS";
        };
    };
    /**
     * Create a Nodemailer transporter from SMTP account
     */
    createTransporter(host: string, port: number, encryption: string, username: string, password: string): nodemailer.Transporter<import("nodemailer/lib/smtp-pool").SentMessageInfo, import("nodemailer/lib/smtp-pool").Options>;
    /**
     * Get a ready-to-use transporter for a specific SMTP account
     */
    getTransporter(smtpId: string): Promise<{
        transporter: nodemailer.Transporter;
        smtp: SmtpAccount;
    }>;
    private logActivity;
}
export declare const smtpService: SmtpService;
export {};
//# sourceMappingURL=smtp.service.d.ts.map