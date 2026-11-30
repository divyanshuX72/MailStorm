"use strict";
/**
 * Contact Service — Business Logic
 * Handles contact management, import/export, and validation
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.contactService = void 0;
const contact_repository_1 = require("../repositories/contact.repository");
const helpers_1 = require("../utils/helpers");
const pagination_1 = require("../utils/pagination");
const logger_1 = __importDefault(require("../utils/logger"));
const database_1 = __importDefault(require("../config/database"));
const XLSX = __importStar(require("xlsx"));
const fs_1 = __importDefault(require("fs"));
class ContactService {
    /**
     * Create a single contact
     */
    async create(userId, input) {
        // Check for duplicate
        const existing = await contact_repository_1.contactRepository.findByEmailAndUser(input.email, userId);
        if (existing) {
            throw new helpers_1.AppError('A contact with this email already exists', 409);
        }
        let resolvedGroupName = input.groupName;
        if (resolvedGroupName) {
            resolvedGroupName = await contact_repository_1.contactRepository.resolveGroupName(userId, resolvedGroupName);
        }
        const contact = await contact_repository_1.contactRepository.create({
            email: input.email,
            firstName: input.firstName,
            lastName: input.lastName,
            company: input.company,
            phone: input.phone,
            tags: input.tags ? JSON.stringify(input.tags) : null,
            groupName: resolvedGroupName || null,
            source: 'manual',
            user: { connect: { id: userId } },
        });
        await this.logActivity(userId, 'CREATE', contact.id);
        return contact;
    }
    /**
     * Get paginated contacts with search and filters
     */
    async getAll(userId, query) {
        const { page, limit, skip } = (0, pagination_1.parsePagination)(query);
        const { field, order } = (0, pagination_1.parseSort)(query.sortBy, query.sortOrder, [
            'email', 'firstName', 'lastName', 'company', 'groupName', 'status', 'createdAt',
        ]);
        // Build where clause
        const where = { userId };
        // Search across email, name, company
        if (query.search) {
            where.OR = [
                { email: { contains: query.search } },
                { firstName: { contains: query.search } },
                { lastName: { contains: query.search } },
                { company: { contains: query.search } },
            ];
        }
        if (query.groupName)
            where.groupName = query.groupName;
        if (query.status)
            where.status = query.status;
        // Tag filtering (search within JSON string)
        if (query.tag) {
            where.tags = { contains: query.tag };
        }
        const { contacts, total } = await contact_repository_1.contactRepository.findAll({
            skip,
            take: limit,
            where,
            orderBy: { [field]: order },
        });
        return {
            data: contacts,
            pagination: (0, pagination_1.createPaginationMeta)(total, page, limit),
        };
    }
    /**
     * Get a single contact
     */
    async getById(id, userId) {
        const contact = await contact_repository_1.contactRepository.findById(id);
        if (!contact || contact.userId !== userId) {
            throw new helpers_1.AppError('Contact not found', 404);
        }
        return contact;
    }
    /**
     * Update a contact
     */
    async update(id, userId, input) {
        const contact = await contact_repository_1.contactRepository.findById(id);
        if (!contact || contact.userId !== userId) {
            throw new helpers_1.AppError('Contact not found', 404);
        }
        // Check for duplicate email if email is being changed
        if (input.email && input.email !== contact.email) {
            const existing = await contact_repository_1.contactRepository.findByEmailAndUser(input.email, userId);
            if (existing) {
                throw new helpers_1.AppError('A contact with this email already exists', 409);
            }
        }
        const updateData = { ...input };
        if (input.tags) {
            updateData.tags = JSON.stringify(input.tags);
        }
        if (input.groupName !== undefined) {
            if (input.groupName) {
                updateData.groupName = await contact_repository_1.contactRepository.resolveGroupName(userId, input.groupName);
            }
            else {
                updateData.groupName = null;
            }
        }
        const updated = await contact_repository_1.contactRepository.update(id, updateData);
        await this.logActivity(userId, 'UPDATE', id);
        return updated;
    }
    /**
     * Delete a contact
     */
    async delete(id, userId) {
        const contact = await contact_repository_1.contactRepository.findById(id);
        if (!contact || contact.userId !== userId) {
            throw new helpers_1.AppError('Contact not found', 404);
        }
        await contact_repository_1.contactRepository.delete(id);
        await this.logActivity(userId, 'DELETE', id);
    }
    /**
     * Bulk delete contacts
     */
    async bulkDelete(ids, userId) {
        const count = await contact_repository_1.contactRepository.deleteMany(ids, userId);
        await this.logActivity(userId, 'DELETE', `bulk:${count}`);
        return count;
    }
    /**
     * Import contacts from Excel or CSV file
     */
    async importContacts(userId, filePath, groupName) {
        const result = {
            total: 0,
            imported: 0,
            duplicates: 0,
            errors: 0,
            details: [],
        };
        try {
            // Read the file
            const workbook = XLSX.readFile(filePath);
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            const rows = XLSX.utils.sheet_to_json(worksheet);
            result.total = rows.length;
            // Process each row
            const validContacts = [];
            // Resolve the explicit groupName if provided
            let globalResolvedGroup = groupName;
            if (globalResolvedGroup) {
                globalResolvedGroup = await contact_repository_1.contactRepository.resolveGroupName(userId, globalResolvedGroup);
            }
            for (let i = 0; i < rows.length; i++) {
                const row = rows[i];
                const rowNum = i + 2; // Account for header row
                // Extract email (try common column names)
                const email = (row.email || row.Email || row.EMAIL ||
                    row['E-mail'] || row['e-mail'] || row.mail || '').toString().trim().toLowerCase();
                if (!email || !(0, helpers_1.isValidEmail)(email)) {
                    result.errors++;
                    result.details.push({ row: rowNum, email: email || 'empty', error: 'Invalid email' });
                    continue;
                }
                // Check for duplicate in current batch
                if (validContacts.some((c) => c.email === email)) {
                    result.duplicates++;
                    result.details.push({ row: rowNum, email, error: 'Duplicate in file' });
                    continue;
                }
                let rowGroup = (row.group || row.Group || '').toString().trim() || null;
                if (rowGroup && !globalResolvedGroup) {
                    rowGroup = await contact_repository_1.contactRepository.resolveGroupName(userId, rowGroup);
                }
                validContacts.push({
                    email,
                    firstName: (row.firstName || row.first_name || row['First Name'] || row.name || '').toString().trim() || null,
                    lastName: (row.lastName || row.last_name || row['Last Name'] || '').toString().trim() || null,
                    company: (row.company || row.Company || row.organization || '').toString().trim() || null,
                    phone: (row.phone || row.Phone || row.mobile || '').toString().trim() || null,
                    tags: row.tags ? JSON.stringify(row.tags.toString().split(',').map((t) => t.trim())) : null,
                    groupName: globalResolvedGroup || rowGroup || null,
                    source: 'import',
                    userId,
                });
            }
            // Bulk insert (skip duplicates that already exist in DB)
            if (validContacts.length > 0) {
                const insertedCount = await contact_repository_1.contactRepository.createMany(validContacts);
                result.imported = insertedCount;
                result.duplicates += validContacts.length - insertedCount;
            }
            // Clean up the uploaded file
            fs_1.default.unlinkSync(filePath);
            await this.logActivity(userId, 'IMPORT', `imported:${result.imported}`);
            logger_1.default.info(`Contacts imported: ${result.imported}/${result.total}`, { userId });
            return result;
        }
        catch (error) {
            logger_1.default.error('Contact import failed', { error: error.message });
            throw new helpers_1.AppError(`Import failed: ${error.message}`, 400);
        }
    }
    /**
     * Get available contact groups
     */
    async getGroups(userId) {
        return contact_repository_1.contactRepository.getGroups(userId);
    }
    /**
     * Get available tags
     */
    async getTags(userId) {
        return contact_repository_1.contactRepository.getTags(userId);
    }
    async logActivity(userId, action, entityId) {
        try {
            await database_1.default.activityLog.create({
                data: { userId, action, entity: 'Contact', entityId },
            });
        }
        catch { /* silent */ }
    }
}
exports.contactService = new ContactService();
//# sourceMappingURL=contact.service.js.map