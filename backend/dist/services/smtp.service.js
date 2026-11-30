"use strict";
/**
 * SMTP Service — Business Logic
 * Manages SMTP accounts, connection testing, and provider presets
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.smtpService = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const smtp_repository_1 = require("../repositories/smtp.repository");
const encryption_service_1 = require("./encryption.service");
const helpers_1 = require("../utils/helpers");
const constants_1 = require("../utils/constants");
const logger_1 = __importDefault(require("../utils/logger"));
const database_1 = __importDefault(require("../config/database"));
class SmtpService {
    /**
     * Create a new SMTP account
     */
    async create(userId, input) {
        // Encrypt the SMTP password
        const encryptedPassword = (0, encryption_service_1.encrypt)(input.password);
        const smtp = await smtp_repository_1.smtpRepository.create({
            name: input.name,
            host: input.host,
            port: input.port,
            username: input.username,
            encryptedPassword,
            encryption: input.encryption,
            fromEmail: input.fromEmail,
            fromName: input.fromName,
            provider: input.provider,
            maxPerHour: input.maxPerHour || 100,
            maxPerDay: input.maxPerDay || 2000,
            user: { connect: { id: userId } },
        });
        // Log activity
        await this.logActivity(userId, 'CREATE', smtp.id);
        logger_1.default.info(`SMTP account created: ${smtp.name}`, { userId });
        const { encryptedPassword: _, ...safeSMTP } = smtp;
        return safeSMTP;
    }
    /**
     * Get all SMTP accounts for a user
     */
    async getAll(userId) {
        const accounts = await smtp_repository_1.smtpRepository.findByUserId(userId);
        return accounts.map(({ encryptedPassword, ...rest }) => rest);
    }
    /**
     * Get a single SMTP account by ID
     */
    async getById(id, userId) {
        const smtp = await smtp_repository_1.smtpRepository.findById(id);
        if (!smtp || smtp.userId !== userId) {
            throw new helpers_1.AppError('SMTP account not found', 404);
        }
        const { encryptedPassword, ...safeSMTP } = smtp;
        return safeSMTP;
    }
    /**
     * Update an SMTP account
     */
    async update(id, userId, input) {
        const smtp = await smtp_repository_1.smtpRepository.findById(id);
        if (!smtp || smtp.userId !== userId) {
            throw new helpers_1.AppError('SMTP account not found', 404);
        }
        const updateData = { ...input };
        // If password is provided, encrypt it
        if (input.password) {
            updateData.encryptedPassword = (0, encryption_service_1.encrypt)(input.password);
            delete updateData.password;
        }
        const updated = await smtp_repository_1.smtpRepository.update(id, updateData);
        await this.logActivity(userId, 'UPDATE', id);
        const { encryptedPassword, ...safeSMTP } = updated;
        return safeSMTP;
    }
    /**
     * Delete an SMTP account
     */
    async delete(id, userId) {
        const smtp = await smtp_repository_1.smtpRepository.findById(id);
        if (!smtp || smtp.userId !== userId) {
            throw new helpers_1.AppError('SMTP account not found', 404);
        }
        // Check if linked to any campaigns
        const campaignCount = await database_1.default.campaign.count({
            where: { smtpAccountId: id },
        });
        if (campaignCount > 0) {
            throw new helpers_1.AppError(`Cannot delete SMTP account because it is linked to ${campaignCount} campaign(s). Please delete or reassign those campaigns first.`, 400);
        }
        await smtp_repository_1.smtpRepository.delete(id);
        await this.logActivity(userId, 'DELETE', id);
        logger_1.default.info(`SMTP account deleted: ${smtp.name}`, { userId });
    }
    /**
     * Test SMTP connection by sending a test email
     */
    async testConnection(id, userId, testEmail) {
        const smtp = await smtp_repository_1.smtpRepository.findById(id);
        if (!smtp || smtp.userId !== userId) {
            throw new helpers_1.AppError('SMTP account not found', 404);
        }
        const startTime = Date.now();
        try {
            const password = (0, encryption_service_1.decrypt)(smtp.encryptedPassword);
            const transporter = this.createTransporter(smtp.host, smtp.port, smtp.encryption, smtp.username, password);
            // Verify connection
            await transporter.verify();
            // Send test email
            await transporter.sendMail({
                from: `"${smtp.fromName}" <${smtp.fromEmail}>`,
                to: testEmail,
                subject: 'SMTP Test — Email Campaign Manager',
                html: `
          <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h2>✅ SMTP Connection Test Successful</h2>
            <p>This is a test email from your Email Campaign Manager.</p>
            <p><strong>SMTP Account:</strong> ${smtp.name}</p>
            <p><strong>Provider:</strong> ${smtp.provider}</p>
            <p><strong>Host:</strong> ${smtp.host}:${smtp.port}</p>
            <p style="color: #666; font-size: 12px;">Sent at ${new Date().toISOString()}</p>
          </div>
        `,
            });
            const responseTime = Date.now() - startTime;
            await this.logActivity(userId, 'TEST', id);
            return {
                success: true,
                message: 'SMTP connection test successful. Test email sent.',
                responseTime,
            };
        }
        catch (error) {
            const responseTime = Date.now() - startTime;
            logger_1.default.error('SMTP test failed', { error: error.message, smtpId: id });
            return {
                success: false,
                message: `SMTP test failed: ${error.message}`,
                responseTime,
            };
        }
    }
    /**
     * Set an SMTP account as default
     */
    async setDefault(id, userId) {
        const smtp = await smtp_repository_1.smtpRepository.findById(id);
        if (!smtp || smtp.userId !== userId) {
            throw new helpers_1.AppError('SMTP account not found', 404);
        }
        await smtp_repository_1.smtpRepository.setDefault(id, userId);
    }
    /**
     * Toggle enable/disable for an SMTP account
     */
    async toggleEnabled(id, userId) {
        const smtp = await smtp_repository_1.smtpRepository.findById(id);
        if (!smtp || smtp.userId !== userId) {
            throw new helpers_1.AppError('SMTP account not found', 404);
        }
        const updated = await smtp_repository_1.smtpRepository.update(id, { isEnabled: !smtp.isEnabled });
        return updated.isEnabled;
    }
    /**
     * Get SMTP provider presets
     */
    getProviderPresets() {
        return constants_1.SMTP_PRESETS;
    }
    /**
     * Create a Nodemailer transporter from SMTP account
     */
    createTransporter(host, port, encryption, username, password) {
        return nodemailer_1.default.createTransport({
            host,
            port,
            secure: encryption === 'SSL',
            auth: { user: username, pass: password },
            tls: {
                rejectUnauthorized: false,
            },
            pool: true,
            maxConnections: 5,
            maxMessages: 100,
            rateDelta: 1000,
            rateLimit: 10,
        });
    }
    /**
     * Get a ready-to-use transporter for a specific SMTP account
     */
    async getTransporter(smtpId) {
        const smtp = await smtp_repository_1.smtpRepository.findById(smtpId);
        if (!smtp) {
            throw new helpers_1.AppError('SMTP account not found', 404);
        }
        const password = (0, encryption_service_1.decrypt)(smtp.encryptedPassword);
        const transporter = this.createTransporter(smtp.host, smtp.port, smtp.encryption, smtp.username, password);
        return { transporter, smtp };
    }
    async logActivity(userId, action, entityId) {
        try {
            await database_1.default.activityLog.create({
                data: {
                    userId,
                    action,
                    entity: 'SmtpAccount',
                    entityId,
                },
            });
        }
        catch (error) {
            logger_1.default.error('Failed to log SMTP activity', { error });
        }
    }
}
exports.smtpService = new SmtpService();
//# sourceMappingURL=smtp.service.js.map