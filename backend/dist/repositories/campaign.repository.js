"use strict";
/**
 * Campaign Repository — Database Access Layer
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.campaignRepository = exports.CampaignRepository = void 0;
const database_1 = __importDefault(require("../config/database"));
class CampaignRepository {
    async create(data) {
        return database_1.default.campaign.create({ data });
    }
    async findById(id) {
        return database_1.default.campaign.findUnique({
            where: { id },
            include: {
                smtpAccount: { select: { id: true, name: true, fromEmail: true, provider: true } },
                template: { select: { id: true, name: true, type: true } },
                _count: { select: { recipients: true, attachments: true } },
            },
        });
    }
    async findAll(params) {
        const [campaigns, total] = await Promise.all([
            database_1.default.campaign.findMany({
                skip: params.skip,
                take: params.take,
                where: params.where,
                orderBy: params.orderBy,
                include: {
                    smtpAccount: { select: { name: true, provider: true } },
                    template: { select: { name: true } },
                    _count: { select: { recipients: true } },
                },
            }),
            database_1.default.campaign.count({ where: params.where }),
        ]);
        return { campaigns, total };
    }
    async update(id, data) {
        return database_1.default.campaign.update({ where: { id }, data });
    }
    async delete(id) {
        return database_1.default.campaign.delete({ where: { id } });
    }
    // Recipient operations
    async addRecipients(data) {
        const result = await database_1.default.campaignRecipient.createMany({
            data,
            skipDuplicates: true,
        });
        return result.count;
    }
    async getRecipients(campaignId, params) {
        const where = { campaignId };
        if (params?.status) {
            where.status = params.status;
        }
        const [recipients, total] = await Promise.all([
            database_1.default.campaignRecipient.findMany({
                where,
                skip: params?.skip,
                take: params?.take,
                include: {
                    contact: { select: { email: true, firstName: true, lastName: true } },
                },
                orderBy: { createdAt: 'asc' },
            }),
            database_1.default.campaignRecipient.count({ where }),
        ]);
        return { recipients, total };
    }
    async getPendingRecipients(campaignId, limit) {
        return database_1.default.campaignRecipient.findMany({
            where: {
                campaignId,
                status: { in: ['PENDING', 'QUEUED'] },
            },
            take: limit,
            include: {
                contact: true,
            },
            orderBy: { createdAt: 'asc' },
        });
    }
    async getFailedRecipients(campaignId) {
        return database_1.default.campaignRecipient.findMany({
            where: {
                campaignId,
                status: 'FAILED',
                retryCount: { lt: 3 },
            },
            include: { contact: true },
        });
    }
    async updateRecipientStatus(id, status, error) {
        const data = {
            status: status,
        };
        if (status === 'SENT') {
            data.sentAt = new Date();
        }
        if (error) {
            data.error = error;
        }
        if (status === 'FAILED') {
            data.retryCount = { increment: 1 };
        }
        return database_1.default.campaignRecipient.update({ where: { id }, data });
    }
    async updateCampaignStats(campaignId) {
        const stats = await database_1.default.campaignRecipient.groupBy({
            by: ['status'],
            where: { campaignId },
            _count: { status: true },
        });
        let sent = 0, failed = 0;
        stats.forEach((s) => {
            if (s.status === 'SENT')
                sent = s._count.status;
            if (s.status === 'FAILED')
                failed = s._count.status;
        });
        await database_1.default.campaign.update({
            where: { id: campaignId },
            data: { sent, failed },
        });
    }
    // Attachment operations
    async addAttachment(data) {
        return database_1.default.attachment.create({ data });
    }
    async getAttachments(campaignId) {
        return database_1.default.attachment.findMany({ where: { campaignId } });
    }
    async deleteAttachment(id) {
        return database_1.default.attachment.delete({ where: { id } });
    }
    async count(userId) {
        return database_1.default.campaign.count({ where: { userId } });
    }
    async findScheduledCampaigns() {
        return database_1.default.campaign.findMany({
            where: {
                status: 'SCHEDULED',
                scheduledAt: { lte: new Date() },
            },
            include: {
                smtpAccount: true,
                template: true,
            },
        });
    }
}
exports.CampaignRepository = CampaignRepository;
exports.campaignRepository = new CampaignRepository();
//# sourceMappingURL=campaign.repository.js.map