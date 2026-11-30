"use strict";
/**
 * Queue Service — Campaign Email Queue
 * In-memory queue with concurrency control and rate limiting
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.queueService = void 0;
const email_service_1 = require("./email.service");
const campaign_repository_1 = require("../repositories/campaign.repository");
const helpers_1 = require("../utils/helpers");
const logger_1 = __importDefault(require("../utils/logger"));
const database_1 = __importDefault(require("../config/database"));
class QueueService {
    activeCampaigns = new Map();
    /**
     * Start processing a campaign
     */
    async startCampaign(campaignId) {
        // Get campaign with relations
        const campaign = await database_1.default.campaign.findUnique({
            where: { id: campaignId },
            include: {
                smtpAccount: true,
                template: true,
                attachments: true,
            },
        });
        if (!campaign) {
            throw new Error('Campaign not found');
        }
        if (campaign.status !== 'DRAFT' && campaign.status !== 'SCHEDULED' && campaign.status !== 'PAUSED') {
            throw new Error(`Campaign cannot be started from status: ${campaign.status}`);
        }
        // Register campaign in queue
        this.activeCampaigns.set(campaignId, {
            campaignId,
            isPaused: false,
            isCancelled: false,
        });
        // Update campaign status
        await campaign_repository_1.campaignRepository.update(campaignId, {
            status: 'RUNNING',
            startedAt: campaign.startedAt || new Date(),
        });
        // Process in background
        this.processCampaign(campaign).catch((error) => {
            logger_1.default.error(`Campaign processing error: ${campaignId}`, { error: error.message });
        });
    }
    /**
     * Pause a running campaign
     */
    async pauseCampaign(campaignId) {
        const queued = this.activeCampaigns.get(campaignId);
        if (queued) {
            queued.isPaused = true;
        }
        await campaign_repository_1.campaignRepository.update(campaignId, { status: 'PAUSED' });
        logger_1.default.info(`Campaign paused: ${campaignId}`);
    }
    /**
     * Resume a paused campaign
     */
    async resumeCampaign(campaignId) {
        const queued = this.activeCampaigns.get(campaignId);
        if (queued) {
            queued.isPaused = false;
            queued.isCancelled = false;
        }
        await this.startCampaign(campaignId);
    }
    /**
     * Cancel a campaign
     */
    async cancelCampaign(campaignId) {
        const queued = this.activeCampaigns.get(campaignId);
        if (queued) {
            queued.isCancelled = true;
        }
        await campaign_repository_1.campaignRepository.update(campaignId, { status: 'CANCELLED' });
        this.activeCampaigns.delete(campaignId);
        logger_1.default.info(`Campaign cancelled: ${campaignId}`);
    }
    /**
     * Retry failed emails for a campaign
     */
    async retryFailed(campaignId) {
        // Reset failed recipients to PENDING
        await database_1.default.campaignRecipient.updateMany({
            where: {
                campaignId,
                status: 'FAILED',
                retryCount: { lt: 3 },
            },
            data: { status: 'PENDING' },
        });
        // Restart campaign
        await this.startCampaign(campaignId);
    }
    /**
     * Get campaign progress
     */
    async getProgress(campaignId) {
        const campaign = await campaign_repository_1.campaignRepository.findById(campaignId);
        if (!campaign)
            return null;
        return {
            campaignId: campaign.id,
            status: campaign.status,
            total: campaign.totalRecipients,
            sent: campaign.sent,
            failed: campaign.failed,
            percentage: campaign.totalRecipients > 0
                ? Math.round((campaign.sent / campaign.totalRecipients) * 100)
                : 0,
            isActive: this.activeCampaigns.has(campaignId),
        };
    }
    /**
     * Process campaign — send emails in batches
     */
    async processCampaign(campaign) {
        const batchSize = campaign.batchSize || 50;
        const delayMs = campaign.delayMs || 1000;
        logger_1.default.info(`Processing campaign: ${campaign.name} (batch: ${batchSize}, delay: ${delayMs}ms)`);
        // Prepare attachments
        const attachments = campaign.attachments.map((a) => ({
            filename: a.originalName,
            path: a.path,
        }));
        try {
            while (true) {
                const queued = this.activeCampaigns.get(campaign.id);
                // Check if cancelled
                if (!queued || queued.isCancelled) {
                    logger_1.default.info(`Campaign cancelled: ${campaign.id}`);
                    break;
                }
                // Check if paused
                if (queued.isPaused) {
                    await (0, helpers_1.delay)(1000);
                    continue;
                }
                // Get next batch of pending recipients
                const pendingRecipients = await campaign_repository_1.campaignRepository.getPendingRecipients(campaign.id, batchSize);
                // If no more pending recipients, campaign is complete
                if (pendingRecipients.length === 0) {
                    await campaign_repository_1.campaignRepository.update(campaign.id, {
                        status: 'COMPLETED',
                        completedAt: new Date(),
                    });
                    await campaign_repository_1.campaignRepository.updateCampaignStats(campaign.id);
                    this.activeCampaigns.delete(campaign.id);
                    logger_1.default.info(`Campaign completed: ${campaign.name}`);
                    // Create notification
                    await database_1.default.notification.create({
                        data: {
                            userId: campaign.userId,
                            title: 'Campaign Completed',
                            message: `Campaign "${campaign.name}" has been completed.`,
                            type: 'SUCCESS',
                        },
                    });
                    break;
                }
                // Process batch with limited concurrency (e.g., 5 at a time) to be faster
                const CONCURRENCY = 5;
                for (let i = 0; i < pendingRecipients.length; i += CONCURRENCY) {
                    const chunk = pendingRecipients.slice(i, i + CONCURRENCY);
                    const queued = this.activeCampaigns.get(campaign.id);
                    if (!queued || queued.isCancelled || queued.isPaused)
                        break;
                    await Promise.all(chunk.map(async (recipient) => {
                        // Mark as sending
                        await campaign_repository_1.campaignRepository.updateRecipientStatus(recipient.id, 'SENDING');
                        // Send email
                        const result = await email_service_1.emailService.sendPersonalizedEmail(campaign.smtpAccount, campaign.template, recipient.contact, campaign.subject, attachments.length > 0 ? attachments : undefined);
                        if (result.success) {
                            await campaign_repository_1.campaignRepository.updateRecipientStatus(recipient.id, 'SENT');
                        }
                        else {
                            await campaign_repository_1.campaignRepository.updateRecipientStatus(recipient.id, 'FAILED', result.error);
                        }
                    }));
                    // Update campaign stats periodically
                    await campaign_repository_1.campaignRepository.updateCampaignStats(campaign.id);
                    // Delay between chunks to avoid spam
                    await (0, helpers_1.delay)(Math.max(100, delayMs / (batchSize / CONCURRENCY)));
                }
                // Delay between batches
                await (0, helpers_1.delay)(delayMs);
            }
        }
        catch (error) {
            logger_1.default.error(`Campaign processing failed: ${campaign.id}`, { error: error.message });
            await campaign_repository_1.campaignRepository.update(campaign.id, { status: 'FAILED' });
            await campaign_repository_1.campaignRepository.updateCampaignStats(campaign.id);
            this.activeCampaigns.delete(campaign.id);
            await database_1.default.notification.create({
                data: {
                    userId: campaign.userId,
                    title: 'Campaign Failed',
                    message: `Campaign "${campaign.name}" failed: ${error.message}`,
                    type: 'ERROR',
                },
            });
        }
    }
}
exports.queueService = new QueueService();
//# sourceMappingURL=queue.service.js.map