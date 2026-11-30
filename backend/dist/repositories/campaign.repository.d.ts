/**
 * Campaign Repository — Database Access Layer
 */
import { Prisma, Campaign, CampaignRecipient } from '@prisma/client';
export declare class CampaignRepository {
    create(data: Prisma.CampaignCreateInput): Promise<Campaign>;
    findById(id: string): Promise<Campaign | null>;
    findAll(params: {
        skip: number;
        take: number;
        where?: Prisma.CampaignWhereInput;
        orderBy?: Prisma.CampaignOrderByWithRelationInput;
    }): Promise<{
        campaigns: ({
            smtpAccount: {
                name: string;
                provider: import(".prisma/client").$Enums.SmtpProvider;
            };
            template: {
                name: string;
            };
            _count: {
                recipients: number;
            };
        } & {
            status: import(".prisma/client").$Enums.CampaignStatus;
            name: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            subject: string;
            scheduledAt: Date | null;
            startedAt: Date | null;
            completedAt: Date | null;
            totalRecipients: number;
            sent: number;
            failed: number;
            opened: number;
            clicked: number;
            bounced: number;
            batchSize: number;
            delayMs: number;
            retryAttempts: number;
            contactGroup: string | null;
            smtpAccountId: string;
            templateId: string;
        })[];
        total: number;
    }>;
    update(id: string, data: Prisma.CampaignUpdateInput): Promise<Campaign>;
    delete(id: string): Promise<Campaign>;
    addRecipients(data: Prisma.CampaignRecipientCreateManyInput[]): Promise<number>;
    getRecipients(campaignId: string, params?: {
        skip?: number;
        take?: number;
        status?: string;
    }): Promise<{
        recipients: ({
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
        total: number;
    }>;
    getPendingRecipients(campaignId: string, limit: number): Promise<CampaignRecipient[]>;
    getFailedRecipients(campaignId: string): Promise<CampaignRecipient[]>;
    updateRecipientStatus(id: string, status: string, error?: string): Promise<CampaignRecipient>;
    updateCampaignStats(campaignId: string): Promise<void>;
    addAttachment(data: Prisma.AttachmentCreateInput): Promise<{
        path: string;
        id: string;
        createdAt: Date;
        campaignId: string;
        filename: string;
        originalName: string;
        mimeType: string;
        size: number;
    }>;
    getAttachments(campaignId: string): Promise<{
        path: string;
        id: string;
        createdAt: Date;
        campaignId: string;
        filename: string;
        originalName: string;
        mimeType: string;
        size: number;
    }[]>;
    deleteAttachment(id: string): Promise<{
        path: string;
        id: string;
        createdAt: Date;
        campaignId: string;
        filename: string;
        originalName: string;
        mimeType: string;
        size: number;
    }>;
    count(userId: string): Promise<number>;
    findScheduledCampaigns(): Promise<Campaign[]>;
}
export declare const campaignRepository: CampaignRepository;
//# sourceMappingURL=campaign.repository.d.ts.map