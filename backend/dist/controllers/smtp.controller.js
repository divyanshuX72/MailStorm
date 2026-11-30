"use strict";
/**
 * SMTP Controller — Request Handlers
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.smtpController = void 0;
const smtp_service_1 = require("../services/smtp.service");
const helpers_1 = require("../utils/helpers");
class SmtpController {
    /** POST /api/smtp */
    async create(req, res, next) {
        try {
            const smtp = await smtp_service_1.smtpService.create(req.user.userId, req.body);
            (0, helpers_1.sendSuccess)(res, smtp, 'SMTP account created successfully', 201);
        }
        catch (error) {
            next(error);
        }
    }
    /** GET /api/smtp */
    async getAll(req, res, next) {
        try {
            const accounts = await smtp_service_1.smtpService.getAll(req.user.userId);
            (0, helpers_1.sendSuccess)(res, accounts, 'SMTP accounts retrieved');
        }
        catch (error) {
            next(error);
        }
    }
    /** GET /api/smtp/:id */
    async getById(req, res, next) {
        try {
            const smtp = await smtp_service_1.smtpService.getById(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, smtp, 'SMTP account retrieved');
        }
        catch (error) {
            next(error);
        }
    }
    /** PUT /api/smtp/:id */
    async update(req, res, next) {
        try {
            const smtp = await smtp_service_1.smtpService.update(req.params.id, req.user.userId, req.body);
            (0, helpers_1.sendSuccess)(res, smtp, 'SMTP account updated');
        }
        catch (error) {
            next(error);
        }
    }
    /** DELETE /api/smtp/:id */
    async delete(req, res, next) {
        try {
            await smtp_service_1.smtpService.delete(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, null, 'SMTP account deleted');
        }
        catch (error) {
            next(error);
        }
    }
    /** POST /api/smtp/:id/test */
    async test(req, res, next) {
        try {
            const result = await smtp_service_1.smtpService.testConnection(req.params.id, req.user.userId, req.body.testEmail);
            (0, helpers_1.sendSuccess)(res, result, result.message);
        }
        catch (error) {
            next(error);
        }
    }
    /** PATCH /api/smtp/:id/default */
    async setDefault(req, res, next) {
        try {
            await smtp_service_1.smtpService.setDefault(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, null, 'Default SMTP set');
        }
        catch (error) {
            next(error);
        }
    }
    /** PATCH /api/smtp/:id/toggle */
    async toggleEnabled(req, res, next) {
        try {
            const isEnabled = await smtp_service_1.smtpService.toggleEnabled(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, { isEnabled }, `SMTP account ${isEnabled ? 'enabled' : 'disabled'}`);
        }
        catch (error) {
            next(error);
        }
    }
    /** GET /api/smtp/presets */
    async getPresets(_req, res, next) {
        try {
            const presets = smtp_service_1.smtpService.getProviderPresets();
            (0, helpers_1.sendSuccess)(res, presets, 'SMTP presets retrieved');
        }
        catch (error) {
            next(error);
        }
    }
}
exports.smtpController = new SmtpController();
//# sourceMappingURL=smtp.controller.js.map