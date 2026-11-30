"use strict";
/**
 * SMTP Repository — Database Access Layer
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.smtpRepository = exports.SmtpRepository = void 0;
const database_1 = __importDefault(require("../config/database"));
class SmtpRepository {
    async create(data) {
        return database_1.default.smtpAccount.create({ data });
    }
    async findById(id) {
        return database_1.default.smtpAccount.findUnique({ where: { id } });
    }
    async findByUserId(userId) {
        return database_1.default.smtpAccount.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findDefault(userId) {
        return database_1.default.smtpAccount.findFirst({
            where: { userId, isDefault: true, isEnabled: true },
        });
    }
    async findEnabled(userId) {
        return database_1.default.smtpAccount.findMany({
            where: { userId, isEnabled: true },
        });
    }
    async update(id, data) {
        return database_1.default.smtpAccount.update({ where: { id }, data });
    }
    async delete(id) {
        return database_1.default.smtpAccount.delete({ where: { id } });
    }
    async clearDefault(userId) {
        await database_1.default.smtpAccount.updateMany({
            where: { userId, isDefault: true },
            data: { isDefault: false },
        });
    }
    async setDefault(id, userId) {
        const current = await this.findById(id);
        const isCurrentlyDefault = current?.isDefault;
        // Clear existing default
        await this.clearDefault(userId);
        // If it was already default, we leave it cleared (toggle off)
        if (isCurrentlyDefault) {
            return current;
        }
        // Set new default
        return database_1.default.smtpAccount.update({
            where: { id },
            data: { isDefault: true },
        });
    }
    async incrementSentCount(id) {
        await database_1.default.smtpAccount.update({
            where: { id },
            data: {
                sentToday: { increment: 1 },
                sentThisHour: { increment: 1 },
            },
        });
    }
    async resetHourlyCount(id) {
        await database_1.default.smtpAccount.update({
            where: { id },
            data: { sentThisHour: 0 },
        });
    }
    async resetDailyCount(id) {
        await database_1.default.smtpAccount.update({
            where: { id },
            data: { sentToday: 0, lastResetAt: new Date() },
        });
    }
    async count(userId) {
        return database_1.default.smtpAccount.count({ where: { userId } });
    }
}
exports.SmtpRepository = SmtpRepository;
exports.smtpRepository = new SmtpRepository();
//# sourceMappingURL=smtp.repository.js.map