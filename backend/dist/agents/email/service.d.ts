/**
 * Email Agent — Service Layer
 * Delegates to existing backend services. Contains ZERO business logic.
 * This is a pure orchestration layer that bridges the agent API to existing services.
 */
import { AgentExecuteResult, AutocompleteResult, AgentHistoryEntry } from '../types';
declare class EmailAgentService {
    /**
     * Fetch all templates for a user
     */
    getTemplates(userId: string): Promise<{
        type: import(".prisma/client").$Enums.TemplateType;
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        subject: string;
    }[]>;
    /**
     * Fetch all contact groups for a user with contact counts
     */
    getGroups(userId: string): Promise<{
        name: string;
        contactCount: number;
    }[]>;
    /**
     * Fetch all enabled SMTP accounts for a user
     */
    getSmtpAccounts(userId: string): Promise<{
        name: string;
        id: string;
        host: string;
        port: number;
        fromEmail: string;
        fromName: string;
        provider: import(".prisma/client").$Enums.SmtpProvider;
        isDefault: boolean;
        isEnabled: boolean;
    }[]>;
    /**
     * Fetch campaigns for a user
     */
    getCampaigns(userId: string, status?: string): Promise<{
        status: import(".prisma/client").$Enums.CampaignStatus;
        name: string;
        id: string;
        createdAt: Date;
        smtpAccount: {
            name: string;
        };
        template: {
            name: string;
        };
        subject: string;
        startedAt: Date | null;
        completedAt: Date | null;
        totalRecipients: number;
        sent: number;
        failed: number;
        contactGroup: string | null;
    }[]>;
    /**
     * Get email agent stats
     */
    getStats(userId: string): Promise<{
        templates: number;
        groups: number;
        smtpAccounts: number;
        campaigns: number;
        totalSent: number;
        totalFailed: number;
        successRate: number;
    }>;
    /**
     * Execute a send email command with resolved parameters
     */
    executeSend(userId: string, params: {
        templateId: string;
        groupName: string;
        smtpAccountId: string;
    }): Promise<AgentExecuteResult>;
    /**
     * Execute a run campaign command
     */
    executeRunCampaign(userId: string, campaignId: string): Promise<AgentExecuteResult>;
    /**
     * Get autocomplete suggestions for the email agent
     */
    getAutocomplete(userId: string, partial: string, context?: string): Promise<AutocompleteResult>;
    /**
     * Get recent campaign activity as history entries
     */
    getHistory(userId: string, limit?: number): Promise<AgentHistoryEntry[]>;
}
export declare const emailAgentService: EmailAgentService;
export {};
//# sourceMappingURL=service.d.ts.map