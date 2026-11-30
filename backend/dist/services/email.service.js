"use strict";
/**
 * Email Service — Nodemailer Engine
 * Handles sending individual emails with retry logic and connection pooling
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailService = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const encryption_service_1 = require("./encryption.service");
const helpers_1 = require("../utils/helpers");
const smtp_repository_1 = require("../repositories/smtp.repository");
const logger_1 = __importDefault(require("../utils/logger"));
class EmailService {
    transporterCache = new Map();
    /**
     * Send a single email using a specific SMTP account
     */
    async sendEmail(smtpId, options) {
        try {
            const transporter = await this.getOrCreateTransporter(smtpId);
            const mailOptions = {
                from: options.from
                    ? `"${options.fromName || ''}" <${options.from}>`
                    : undefined,
                to: options.to,
                subject: options.subject,
                html: options.html,
                text: options.text,
                attachments: options.attachments,
            };
            const info = await transporter.sendMail(mailOptions);
            // Increment SMTP send counter
            await smtp_repository_1.smtpRepository.incrementSentCount(smtpId);
            return {
                success: true,
                messageId: info.messageId,
            };
        }
        catch (error) {
            logger_1.default.error(`Email send failed to ${options.to}`, { error: error.message });
            // If transport error, remove from cache to recreate
            if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT' || error.code === 'EAUTH') {
                this.transporterCache.delete(smtpId);
            }
            return {
                success: false,
                error: error.message,
            };
        }
    }
    /**
     * Send personalized email to a contact using a template
     */
    async sendPersonalizedEmail(smtpAccount, template, contact, subject, attachments) {
        // Build variable map from contact data
        const variables = {
            name: [contact.firstName, contact.lastName].filter(Boolean).join(' ') || contact.email,
            firstName: contact.firstName || '',
            lastName: contact.lastName || '',
            email: contact.email,
            company: contact.company || '',
            phone: contact.phone || '',
            unsubscribeLink: `#unsubscribe-${contact.id}`,
        };
        // Replace variables in subject and content
        const personalizedSubject = (0, helpers_1.replaceTemplateVariables)(subject, variables);
        const personalizedHtml = template.htmlContent
            ? (0, helpers_1.replaceTemplateVariables)(template.htmlContent, variables)
            : undefined;
        const personalizedText = template.textContent
            ? (0, helpers_1.replaceTemplateVariables)(template.textContent, variables)
            : undefined;
        return this.sendEmail(smtpAccount.id, {
            to: contact.email,
            subject: personalizedSubject,
            html: personalizedHtml,
            text: personalizedText,
            from: smtpAccount.fromEmail,
            fromName: smtpAccount.fromName,
            attachments,
        });
    }
    /**
     * Send email with retry logic
     */
    async sendWithRetry(smtpId, options, maxRetries = 3) {
        let lastError = '';
        for (let attempt = 1; attempt <= maxRetries; attempt++) {
            const result = await this.sendEmail(smtpId, options);
            if (result.success) {
                return result;
            }
            lastError = result.error || 'Unknown error';
            logger_1.default.warn(`Email retry ${attempt}/${maxRetries} for ${options.to}`, { error: lastError });
            // Exponential backoff: 1s, 2s, 4s
            if (attempt < maxRetries) {
                await new Promise((resolve) => setTimeout(resolve, Math.pow(2, attempt) * 1000));
            }
        }
        return {
            success: false,
            error: `Failed after ${maxRetries} attempts: ${lastError}`,
        };
    }
    /**
     * Get or create a cached transporter for an SMTP account
     */
    async getOrCreateTransporter(smtpId) {
        let transporter = this.transporterCache.get(smtpId);
        if (!transporter) {
            const smtp = await smtp_repository_1.smtpRepository.findById(smtpId);
            if (!smtp) {
                throw new Error('SMTP account not found');
            }
            if (!smtp.isEnabled) {
                throw new Error('SMTP account is disabled');
            }
            const password = (0, encryption_service_1.decrypt)(smtp.encryptedPassword);
            transporter = nodemailer_1.default.createTransport({
                host: smtp.host,
                port: smtp.port,
                secure: smtp.encryption === 'SSL',
                auth: { user: smtp.username, pass: password },
                tls: { rejectUnauthorized: false },
                pool: true,
                maxConnections: 5,
                maxMessages: 100,
                rateDelta: 1000,
                rateLimit: 10,
            });
            this.transporterCache.set(smtpId, transporter);
        }
        return transporter;
    }
    /**
     * Clear transporter cache (useful when SMTP settings change)
     */
    clearCache(smtpId) {
        if (smtpId) {
            const transporter = this.transporterCache.get(smtpId);
            if (transporter) {
                transporter.close();
                this.transporterCache.delete(smtpId);
            }
        }
        else {
            this.transporterCache.forEach((t) => t.close());
            this.transporterCache.clear();
        }
    }
}
exports.emailService = new EmailService();
//# sourceMappingURL=email.service.js.map