"use strict";
/**
 * Contact Controller — Request Handlers
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.contactController = void 0;
const contact_service_1 = require("../services/contact.service");
const helpers_1 = require("../utils/helpers");
class ContactController {
    /** POST /api/contacts */
    async create(req, res, next) {
        try {
            const contact = await contact_service_1.contactService.create(req.user.userId, req.body);
            (0, helpers_1.sendSuccess)(res, contact, 'Contact created successfully', 201);
        }
        catch (error) {
            next(error);
        }
    }
    /** GET /api/contacts */
    async getAll(req, res, next) {
        try {
            const result = await contact_service_1.contactService.getAll(req.user.userId, req.query);
            (0, helpers_1.sendSuccess)(res, result, 'Contacts retrieved');
        }
        catch (error) {
            next(error);
        }
    }
    /** GET /api/contacts/:id */
    async getById(req, res, next) {
        try {
            const contact = await contact_service_1.contactService.getById(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, contact, 'Contact retrieved');
        }
        catch (error) {
            next(error);
        }
    }
    /** PUT /api/contacts/:id */
    async update(req, res, next) {
        try {
            const contact = await contact_service_1.contactService.update(req.params.id, req.user.userId, req.body);
            (0, helpers_1.sendSuccess)(res, contact, 'Contact updated');
        }
        catch (error) {
            next(error);
        }
    }
    /** DELETE /api/contacts/:id */
    async delete(req, res, next) {
        try {
            await contact_service_1.contactService.delete(req.params.id, req.user.userId);
            (0, helpers_1.sendSuccess)(res, null, 'Contact deleted');
        }
        catch (error) {
            next(error);
        }
    }
    /** POST /api/contacts/bulk-delete */
    async bulkDelete(req, res, next) {
        try {
            const count = await contact_service_1.contactService.bulkDelete(req.body.ids, req.user.userId);
            (0, helpers_1.sendSuccess)(res, { deletedCount: count }, `${count} contacts deleted`);
        }
        catch (error) {
            next(error);
        }
    }
    /** POST /api/contacts/import */
    async import(req, res, next) {
        try {
            if (!req.file) {
                res.status(400).json({ success: false, message: 'File is required' });
                return;
            }
            const result = await contact_service_1.contactService.importContacts(req.user.userId, req.file.path, req.body.groupName);
            (0, helpers_1.sendSuccess)(res, result, `Imported ${result.imported} of ${result.total} contacts`);
        }
        catch (error) {
            next(error);
        }
    }
    /** GET /api/contacts/groups */
    async getGroups(req, res, next) {
        try {
            const groups = await contact_service_1.contactService.getGroups(req.user.userId);
            (0, helpers_1.sendSuccess)(res, groups, 'Groups retrieved');
        }
        catch (error) {
            next(error);
        }
    }
    /** GET /api/contacts/tags */
    async getTags(req, res, next) {
        try {
            const tags = await contact_service_1.contactService.getTags(req.user.userId);
            (0, helpers_1.sendSuccess)(res, tags, 'Tags retrieved');
        }
        catch (error) {
            next(error);
        }
    }
}
exports.contactController = new ContactController();
//# sourceMappingURL=contact.controller.js.map