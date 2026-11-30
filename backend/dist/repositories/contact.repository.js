"use strict";
/**
 * Contact Repository — Database Access Layer
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.contactRepository = exports.ContactRepository = void 0;
const database_1 = __importDefault(require("../config/database"));
class ContactRepository {
    async create(data) {
        return database_1.default.contact.create({ data });
    }
    async createMany(data) {
        const result = await database_1.default.contact.createMany({
            data,
            skipDuplicates: true,
        });
        return result.count;
    }
    async findById(id) {
        return database_1.default.contact.findUnique({ where: { id } });
    }
    async findByEmailAndUser(email, userId) {
        return database_1.default.contact.findUnique({
            where: { email_userId: { email, userId } },
        });
    }
    async findAll(params) {
        const [contacts, total] = await Promise.all([
            database_1.default.contact.findMany({
                skip: params.skip,
                take: params.take,
                where: params.where,
                orderBy: params.orderBy,
            }),
            database_1.default.contact.count({ where: params.where }),
        ]);
        return { contacts, total };
    }
    async update(id, data) {
        return database_1.default.contact.update({ where: { id }, data });
    }
    async delete(id) {
        return database_1.default.contact.delete({ where: { id } });
    }
    async deleteMany(ids, userId) {
        const result = await database_1.default.contact.deleteMany({
            where: { id: { in: ids }, userId },
        });
        return result.count;
    }
    async getGroups(userId) {
        const grouped = await database_1.default.contact.groupBy({
            by: ['groupName'],
            where: {
                userId,
                groupName: { not: null },
                NOT: { groupName: '' }
            },
            _count: { id: true },
            orderBy: { groupName: 'asc' },
        });
        return grouped.map((g) => ({ name: g.groupName, count: g._count.id }));
    }
    async resolveGroupName(userId, inputName) {
        const trimmed = inputName.trim();
        if (!trimmed)
            return '';
        // Attempt to find an existing group with the same name (case-insensitive in default MySQL)
        const existing = await database_1.default.contact.findFirst({
            where: { userId, groupName: trimmed },
            select: { groupName: true },
        });
        // If it exists, return the exact casing stored in DB. Otherwise, return the trimmed input.
        return existing?.groupName || trimmed;
    }
    async getTags(userId) {
        const contacts = await database_1.default.contact.findMany({
            where: { userId, tags: { not: null } },
            select: { tags: true },
        });
        const tagSet = new Set();
        contacts.forEach((c) => {
            try {
                const tags = JSON.parse(c.tags || '[]');
                tags.forEach((t) => tagSet.add(t));
            }
            catch { /* ignore parse errors */ }
        });
        return Array.from(tagSet).sort();
    }
    async findByGroup(userId, groupName) {
        return database_1.default.contact.findMany({
            where: { userId, groupName, status: 'ACTIVE', isSubscribed: true },
        });
    }
    async findByIds(ids, userId) {
        return database_1.default.contact.findMany({
            where: { id: { in: ids }, userId, status: 'ACTIVE', isSubscribed: true },
        });
    }
    async count(userId, where) {
        return database_1.default.contact.count({ where: { userId, ...where } });
    }
}
exports.ContactRepository = ContactRepository;
exports.contactRepository = new ContactRepository();
//# sourceMappingURL=contact.repository.js.map