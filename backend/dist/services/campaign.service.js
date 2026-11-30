"use strict";
/**
 * Campaign Service — Business Logic
 * Manages campaign lifecycle: create, start, pause, resume, cancel
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.campaignService = void 0;
const campaign_repository_1 = require("../repositories/campaign.repository");
const contact_repository_1 = require("../repositories/contact.repository");
const smtp_repository_1 = require("../repositories/smtp.repository");
const template_repository_1 = require("../repositories/template.repository");
const queue_service_1 = require("./queue.service");
const helpers_1 = require("../utils/helpers");
const pagination_1 = require("../utils/pagination");
const database_1 = __importDefault(require("../config/database"));
const logger_1 = __importDefault(require("../utils/logger"));
class CampaignService {
    /**
     * Create a new campaign
     */
    async create(userId, input) {
        // Verify SMTP account exists and belongs to user
        const smtp = await smtp_repository_1.smtpRepository.findById(input.smtpAccountId);
        if (!smtp || smtp.userId !== userId) {
            throw new helpers_1.AppError('SMTP account not found', 404);
        }
        // Verify template exists and belongs to user
        const template = await template_repository_1.templateRepository.findById(input.templateId);
        if (!template || template.userId !== userId) {
            throw new helpers_1.AppError('Template not found', 404);
        }
        // Get contacts for the campaign
        let contacts;
        if (input.contactIds && input.contactIds.length > 0) {
            contacts = await contact_repository_1.contactRepository.findByIds(input.contactIds, userId);
        }
        else if (input.contactGroup) {
            contacts = await contact_repository_1.contactRepository.findByGroup(userId, input.contactGroup);
        }
        else {
            throw new helpers_1.AppError('Either contactGroup or contactIds must be provided', 400);
        }
        if (contacts.length === 0) {
            throw new helpers_1.AppError('No active contacts found for this campaign', 400);
        }
        // Determine status based on scheduling
        const status = input.scheduledAt ? 'SCHEDULED' : 'DRAFT';
        // Create campaign
        const campaign = await campaign_repository_1.campaignRepository.create({
            name: input.name,
            subject: input.subject,
            status,
            scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
            totalRecipients: contacts.length,
            batchSize: input.batchSize || 50,
            delayMs: input.delayMs || 1000,
            retryAttempts: input.retryAttempts || 3,
            contactGroup: input.contactGroup,
            user: { connect: { id: userId } },
            smtpAccount: { connect: { id: input.smtpAccountId } },
            template: { connect: { id: input.templateId } },
        });
        // Create recipient records
        const recipientData = contacts.map((contact) => ({
            campaignId: campaign.id,
            contactId: contact.id,
        }));
        await campaign_repository_1.campaignRepository.addRecipients(recipientData);
        await this.logActivity(userId, 'CREATE', campaign.id);
        logger_1.default.info(`Campaign created: ${campaign.name} with ${contacts.length} recipients`);
        return campaign;
    }
    /**
     * Get all campaigns with pagination
     */
    async getAll(userId, query) {
        const { page, limit, skip } = (0, pagination_1.parsePagination)(query);
        const { field, order } = (0, pagination_1.parseSort)(query.sortBy, query.sortOrder, [
            'name', 'status', 'totalRecipients', 'sent', 'createdAt', 'scheduledAt',
        ]);
        const where = { userId };
        if (query.search) {
            where.OR = [{ name: { contains: query.search } }, { subject: { contains: query.search } }];
        }
        if (query.status)
            where.status = query.status;
        const { campaigns, total } = await campaign_repository_1.campaignRepository.findAll({
            skip,
            take: limit,
            where,
            orderBy: { [field]: order },
        });
        return {
            data: campaigns,
            pagination: (0, pagination_1.createPaginationMeta)(total, page, limit),
        };
    }
    /**
     * Get a single campaign with details
     */
    async getById(id, userId) {
        const campaign = await campaign_repository_1.campaignRepository.findById(id);
        if (!campaign || campaign.userId !== userId) {
            throw new helpers_1.AppError('Campaign not found', 404);
        }
        return campaign;
    }
    /**
     * Start a campaign immediately
     */
    async start(id, userId) {
        const campaign = await campaign_repository_1.campaignRepository.findById(id);
        if (!campaign || campaign.userId !== userId) {
            throw new helpers_1.AppError('Campaign not found', 404);
        }
        if (!['DRAFT', 'SCHEDULED'].includes(campaign.status)) {
            throw new helpers_1.AppError(`Campaign cannot be started from status: ${campaign.status}`, 400);
        }
        await queue_service_1.queueService.startCampaign(id);
        await this.logActivity(userId, 'SEND', id);
    }
    /**
     * Pause a running campaign
     */
    async pause(id, userId) {
        const campaign = await campaign_repository_1.campaignRepository.findById(id);
        if (!campaign || campaign.userId !== userId) {
            throw new helpers_1.AppError('Campaign not found', 404);
        }
        if (campaign.status !== 'RUNNING') {
            throw new helpers_1.AppError('Only running campaigns can be paused', 400);
        }
        await queue_service_1.queueService.pauseCampaign(id);
        await this.logActivity(userId, 'PAUSE', id);
    }
    /**
     * Resume a paused campaign
     */
    async resume(id, userId) {
        const campaign = await campaign_repository_1.campaignRepository.findById(id);
        if (!campaign || campaign.userId !== userId) {
            throw new helpers_1.AppError('Campaign not found', 404);
        }
        if (campaign.status !== 'PAUSED') {
            throw new helpers_1.AppError('Only paused campaigns can be resumed', 400);
        }
        await queue_service_1.queueService.resumeCampaign(id);
        await this.logActivity(userId, 'RESUME', id);
    }
    /**
     * Cancel a campaign
     */
    async cancel(id, userId) {
        const campaign = await campaign_repository_1.campaignRepository.findById(id);
        if (!campaign || campaign.userId !== userId) {
            throw new helpers_1.AppError('Campaign not found', 404);
        }
        if (!['RUNNING', 'PAUSED', 'SCHEDULED'].includes(campaign.status)) {
            throw new helpers_1.AppError('Campaign cannot be cancelled in its current status', 400);
        }
        await queue_service_1.queueService.cancelCampaign(id);
        await this.logActivity(userId, 'CANCEL', id);
    }
    /**
     * Retry failed emails
     */
    async retryFailed(id, userId) {
        const campaign = await campaign_repository_1.campaignRepository.findById(id);
        if (!campaign || campaign.userId !== userId) {
            throw new helpers_1.AppError('Campaign not found', 404);
        }
        await queue_service_1.queueService.retryFailed(id);
        await this.logActivity(userId, 'SEND', id);
    }
    /**
     * Get campaign progress
     */
    async getProgress(id, userId) {
        const campaign = await campaign_repository_1.campaignRepository.findById(id);
        if (!campaign || campaign.userId !== userId) {
            throw new helpers_1.AppError('Campaign not found', 404);
        }
        return queue_service_1.queueService.getProgress(id);
    }
    /**
     * Get campaign recipients
     */
    async getRecipients(id, userId, query) {
        const campaign = await campaign_repository_1.campaignRepository.findById(id);
        if (!campaign || campaign.userId !== userId) {
            throw new helpers_1.AppError('Campaign not found', 404);
        }
        const { page, limit, skip } = (0, pagination_1.parsePagination)(query);
        const { recipients, total } = await campaign_repository_1.campaignRepository.getRecipients(id, {
            skip,
            take: limit,
            status: query.status,
        });
        return {
            data: recipients,
            pagination: (0, pagination_1.createPaginationMeta)(total, page, limit),
        };
    }
    /**
     * Delete a campaign (only if DRAFT or CANCELLED)
     */
    async delete(id, userId) {
        const campaign = await campaign_repository_1.campaignRepository.findById(id);
        if (!campaign || campaign.userId !== userId) {
            throw new helpers_1.AppError('Campaign not found', 404);
        }
        if (!['DRAFT', 'CANCELLED', 'COMPLETED', 'FAILED'].includes(campaign.status)) {
            throw new helpers_1.AppError('Active campaigns cannot be deleted', 400);
        }
        await campaign_repository_1.campaignRepository.delete(id);
        await this.logActivity(userId, 'DELETE', id);
    }
    /**
     * Duplicate a campaign
     */
    async duplicate(id, userId) {
        const original = await campaign_repository_1.campaignRepository.findById(id);
        if (!original || original.userId !== userId) {
            throw new helpers_1.AppError('Campaign not found', 404);
        }
        const campaign = await campaign_repository_1.campaignRepository.create({
            name: `${original.name} (Copy)`,
            subject: original.subject,
            status: 'DRAFT',
            totalRecipients: 0,
            batchSize: original.batchSize,
            delayMs: original.delayMs,
            retryAttempts: original.retryAttempts,
            contactGroup: original.contactGroup,
            user: { connect: { id: userId } },
            smtpAccount: { connect: { id: original.smtpAccountId } },
            template: { connect: { id: original.templateId } },
        });
        return campaign;
    }
    /**
     * Run a campaign again (duplicate with exact recipients and start)
     */
    async rerun(id, userId) {
        const original = await campaign_repository_1.campaignRepository.findById(id);
        if (!original || original.userId !== userId) {
            throw new helpers_1.AppError('Campaign not found', 404);
        }
        // 1. Create a new campaign, copying fields
        const campaign = await campaign_repository_1.campaignRepository.create({
            name: `${original.name} (Rerun)`,
            subject: original.subject,
            status: 'DRAFT',
            totalRecipients: original.totalRecipients,
            batchSize: original.batchSize,
            delayMs: original.delayMs,
            retryAttempts: original.retryAttempts,
            contactGroup: original.contactGroup,
            user: { connect: { id: userId } },
            smtpAccount: { connect: { id: original.smtpAccountId } },
            template: { connect: { id: original.templateId } },
        });
        // 2. Fetch all recipients from original campaign
        const originalRecipients = await database_1.default.campaignRecipient.findMany({
            where: { campaignId: id },
            select: { contactId: true },
        });
        if (originalRecipients.length > 0) {
            // 3. Bulk insert new recipients for the new campaign
            const newRecipients = originalRecipients.map((r) => ({
                campaignId: campaign.id,
                contactId: r.contactId,
                status: 'PENDING',
            }));
            await database_1.default.campaignRecipient.createMany({ data: newRecipients });
        }
        // 4. Fetch all attachments from original campaign
        const originalAttachments = await database_1.default.attachment.findMany({
            where: { campaignId: id },
        });
        if (originalAttachments.length > 0) {
            // 5. Bulk insert new attachments
            const newAttachments = originalAttachments.map((a) => ({
                filename: a.filename,
                originalName: a.originalName,
                mimeType: a.mimeType,
                size: a.size,
                path: a.path,
                campaignId: campaign.id,
            }));
            await database_1.default.attachment.createMany({ data: newAttachments });
        }
        // 6. Start the new campaign via queue
        await queue_service_1.queueService.startCampaign(campaign.id);
        // 7. Log activity
        await this.logActivity(userId, 'RERUN', campaign.id);
        return campaign;
    }
    async logActivity(userId, action, entityId) {
        try {
            await database_1.default.activityLog.create({
                data: { userId, action, entity: 'Campaign', entityId },
            });
        }
        catch { /* silent */ }
    }
}
exports.campaignService = new CampaignService();
//# sourceMappingURL=campaign.service.js.map