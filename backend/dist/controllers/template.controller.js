"use strict";
/**
 * Template Controller — Request Handlers
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.templateController = void 0;
const template_service_1 = require("../services/template.service");
const helpers_1 = require("../utils/helpers");
class TemplateController {
    /** POST /api/templates */
    async create(req, res, next) {
        try {
            const template = await template_service_1.templateService.create(req.user.userId, req.body);
            (0, helpers_1.sendSuccess)(res, template, 'Template created successfully', 201);
        }
        catch (error) {
            next(error);
        }
    }
    /** GET /api/templates */
    async getAll(req, res, next) {
        try {
            const result = await template_service_1.templateService.getAll(req.user.userId, req.query);
            (0, helpers_1.sendSuccess)(res, result, 'Templates retrieved');
        }
        catch (error) {
            next(error);
        }
    }
    /** GET /api/templates/:id */
    async getById(req, res, next) {
        try {
            const template = await template_service_1.templateService.getById(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, template, 'Template retrieved');
        }
        catch (error) {
            next(error);
        }
    }
    /** PUT /api/templates/:id */
    async update(req, res, next) {
        try {
            const template = await template_service_1.templateService.update(req.params.id, req.user.userId, req.body);
            (0, helpers_1.sendSuccess)(res, template, 'Template updated');
        }
        catch (error) {
            next(error);
        }
    }
    /** DELETE /api/templates/:id */
    async delete(req, res, next) {
        try {
            await template_service_1.templateService.delete(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, null, 'Template deleted');
        }
        catch (error) {
            next(error);
        }
    }
    /** POST /api/templates/preview */
    async preview(req, res, next) {
        try {
            const html = template_service_1.templateService.preview(req.body.htmlContent || '', req.body.variables);
            (0, helpers_1.sendSuccess)(res, { html }, 'Preview generated');
        }
        catch (error) {
            next(error);
        }
    }
}
exports.templateController = new TemplateController();
//# sourceMappingURL=template.controller.js.map