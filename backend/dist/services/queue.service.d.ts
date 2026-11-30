/**
 * Queue Service — Campaign Email Queue
 * In-memory queue with concurrency control and rate limiting
 */
declare class QueueService {
    private activeCampaigns;
    /**
     * Start processing a campaign
     */
    startCampaign(campaignId: string): Promise<void>;
    /**
     * Pause a running campaign
     */
    pauseCampaign(campaignId: string): Promise<void>;
    /**
     * Resume a paused campaign
     */
    resumeCampaign(campaignId: string): Promise<void>;
    /**
     * Cancel a campaign
     */
    cancelCampaign(campaignId: string): Promise<void>;
    /**
     * Retry failed emails for a campaign
     */
    retryFailed(campaignId: string): Promise<void>;
    /**
     * Get campaign progress
     */
    getProgress(campaignId: string): Promise<{
        campaignId: string;
        status: import(".prisma/client").$Enums.CampaignStatus;
        total: number;
        sent: number;
        failed: number;
        percentage: number;
        isActive: boolean;
    } | null>;
    /**
     * Process campaign — send emails in batches
     */
    private processCampaign;
}
export declare const queueService: QueueService;
export {};
//# sourceMappingURL=queue.service.d.ts.map