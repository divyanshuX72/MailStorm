"use strict";
/**
 * Template Service — Business Logic
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.templateService = void 0;
const template_repository_1 = require("../repositories/template.repository");
const helpers_1 = require("../utils/helpers");
const pagination_1 = require("../utils/pagination");
const database_1 = __importDefault(require("../config/database"));
class TemplateService {
    /**
     * Create a new template
     */
    async create(userId, input) {
        // Extract variables from content
        const variables = this.extractVariables(input.htmlContent || input.textContent || '');
        const template = await template_repository_1.templateRepository.create({
            name: input.name,
            subject: input.subject,
            htmlContent: input.htmlContent ? (0, helpers_1.sanitizeHtml)(input.htmlContent) : null,
            textContent: input.textContent,
            type: input.type,
            variables: JSON.stringify(variables),
            user: { connect: { id: userId } },
        });
        await this.logActivity(userId, 'CREATE', template.id);
        return template;
    }
    /**
     * Get all templates with pagination
     */
    async getAll(userId, query) {
        const { page, limit, skip } = (0, pagination_1.parsePagination)(query);
        const { field, order } = (0, pagination_1.parseSort)(query.sortBy, query.sortOrder, [
            'name', 'type', 'createdAt', 'updatedAt',
        ]);
        const where = { userId };
        if (query.search) {
            where.OR = [
                { name: { contains: query.search } },
                { subject: { contains: query.search } },
            ];
        }
        if (query.type)
            where.type = query.type;
        const { templates, total } = await template_repository_1.templateRepository.findAll({
            skip,
            take: limit,
            where,
            orderBy: { [field]: order },
        });
        return {
            data: templates,
            pagination: (0, pagination_1.createPaginationMeta)(total, page, limit),
        };
    }
    /**
     * Get a single template
     */
    async getById(id, userId) {
        const template = await template_repository_1.templateRepository.findById(id);
        if (!template || template.userId !== userId) {
            throw new helpers_1.AppError('Template not found', 404);
        }
        return template;
    }
    /**
     * Update a template
     */
    async update(id, userId, input) {
        const template = await template_repository_1.templateRepository.findById(id);
        if (!template || template.userId !== userId) {
            throw new helpers_1.AppError('Template not found', 404);
        }
        const updateData = { ...input };
        if (input.htmlContent) {
            updateData.htmlContent = (0, helpers_1.sanitizeHtml)(input.htmlContent);
        }
        // Re-extract variables if content changed
        if (input.htmlContent || input.textContent) {
            const content = input.htmlContent || input.textContent || template.htmlContent || template.textContent || '';
            updateData.variables = JSON.stringify(this.extractVariables(content));
        }
        const updated = await template_repository_1.templateRepository.update(id, updateData);
        await this.logActivity(userId, 'UPDATE', id);
        return updated;
    }
    /**
     * Delete a template
     */
    async delete(id, userId) {
        const template = await template_repository_1.templateRepository.findById(id);
        if (!template || template.userId !== userId) {
            throw new helpers_1.AppError('Template not found', 404);
        }
        await template_repository_1.templateRepository.delete(id);
        await this.logActivity(userId, 'DELETE', id);
    }
    /**
     * Preview a template with sample data
     */
    preview(htmlContent, variables = {}) {
        const sampleData = {
            name: 'John Doe',
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            company: 'Acme Corp',
            phone: '+1234567890',
            unsubscribeLink: '#',
            ...variables,
        };
        return (0, helpers_1.replaceTemplateVariables)(htmlContent, sampleData);
    }
    /**
     * Extract {{variable}} patterns from template content
     */
    extractVariables(content) {
        const regex = /\{\{(\w+)\}\}/g;
        const variables = new Set();
        let match;
        while ((match = regex.exec(content)) !== null) {
            variables.add(match[1]);
        }
        return Array.from(variables);
    }
    async logActivity(userId, action, entityId) {
        try {
            await database_1.default.activityLog.create({
                data: { userId, action, entity: 'Template', entityId },
            });
        }
        catch { /* silent */ }
    }
}
exports.templateService = new TemplateService();
//# sourceMappingURL=template.service.js.map