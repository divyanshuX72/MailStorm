/**
 * Campaign Service — Business Logic
 * Manages campaign lifecycle: create, start, pause, resume, cancel
 */
import { CampaignInput, PaginatedResponse } from '../types';
import { Campaign } from '@prisma/client';
declare class CampaignService {
    /**
     * Create a new campaign
     */
    create(userId: string, input: CampaignInput): Promise<Campaign>;
    /**
     * Get all campaigns with pagination
     */
    getAll(userId: string, query: any): Promise<PaginatedResponse<Campaign>>;
    /**
     * Get a single campaign with details
     */
    getById(id: string, userId: string): Promise<Campaign>;
    /**
     * Start a campaign immediately
     */
    start(id: string, userId: string): Promise<void>;
    /**
     * Pause a running campaign
     */
    pause(id: string, userId: string): Promise<void>;
    /**
     * Resume a paused campaign
     */
    resume(id: string, userId: string): Promise<void>;
    /**
     * Cancel a campaign
     */
    cancel(id: string, userId: string): Promise<void>;
    /**
     * Retry failed emails
     */
    retryFailed(id: string, userId: string): Promise<void>;
    /**
     * Get campaign progress
     */
    getProgress(id: string, userId: string): Promise<{
        campaignId: string;
        status: import(".prisma/client").$Enums.CampaignStatus;
        total: number;
        sent: number;
        failed: number;
        percentage: number;
        isActive: boolean;
    } | null>;
    /**
     * Get campaign recipients
     */
    getRecipients(id: string, userId: string, query: any): Promise<{
        data: ({
            contact: {
                email: string;
                firstName: string | null;
                lastName: string | null;
            };
        } & {
            status: import(".prisma/client").$Enums.RecipientStatus;
            error: string | null;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            sentAt: Date | null;
            retryCount: number;
            campaignId: string;
            contactId: string;
        })[];
        pagination: import("../utils/pagination").PaginationMeta;
    }>;
    /**
     * Delete a campaign (only if DRAFT or CANCELLED)
     */
    delete(id: string, userId: string): Promise<void>;
    /**
     * Duplicate a campaign
     */
    duplicate(id: string, userId: string): Promise<Campaign>;
    /**
     * Run a campaign again (duplicate with exact recipients and start)
     */
    rerun(id: string, userId: string): Promise<Campaign>;
    private logActivity;
}
export declare const campaignService: CampaignService;
export {};
//# sourceMappingURL=campaign.service.d.ts.map