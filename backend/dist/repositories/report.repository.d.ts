/**
 * Report Repository — Database Access Layer
 */
export declare class ReportRepository {
    /**
     * Get dashboard statistics for a user
     */
    getDashboardStats(userId: string): Promise<{
        totalContacts: number;
        totalCampaigns: number;
        emailsSent: number;
        emailsPending: number;
        emailsFailed: number;
        successRate: number;
        smtpAccounts: number;
        templates: number;
    }>;
    /**
     * Get campaign history for a user
     */
    getCampaignHistory(userId: string, limit?: number): Promise<{
        status: import(".prisma/client").$Enums.CampaignStatus;
        name: string;
        id: string;
        createdAt: Date;
        completedAt: Date | null;
        totalRecipients: number;
        sent: number;
        failed: number;
    }[]>;
    /**
     * Get daily report — emails sent per day for the last N days
     */
    getDailyReport(userId: string, days?: number): Promise<{
        sent: number;
        failed: number;
        date: string;
    }[]>;
    /**
     * Get monthly report — emails sent per month for the last N months
     */
    getMonthlyReport(userId: string, months?: number): Promise<{
        sent: number;
        failed: number;
        month: string;
    }[]>;
    /**
     * Get SMTP usage report
     */
    getSmtpUsage(userId: string): Promise<{
        name: string;
        id: string;
        provider: import(".prisma/client").$Enums.SmtpProvider;
        isEnabled: boolean;
        maxPerHour: number;
        maxPerDay: number;
        sentToday: number;
        sentThisHour: number;
        _count: {
            campaigns: number;
        };
    }[]>;
    /**
     * Get recent activity logs
     */
    getActivityLogs(userId: string, limit?: number): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        action: string;
        entity: string;
        entityId: string | null;
        details: string | null;
        ipAddress: string | null;
        userAgent: string | null;
    }[]>;
    /**
     * Get all activity logs with pagination
     */
    getAllActivityLogs(params: {
        skip: number;
        take: number;
        userId?: string;
        entity?: string;
        action?: string;
    }): Promise<{
        logs: ({
            user: {
                name: string;
                email: string;
            };
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            action: string;
            entity: string;
            entityId: string | null;
            details: string | null;
            ipAddress: string | null;
            userAgent: string | null;
        })[];
        total: number;
    }>;
}
export declare const reportRepository: ReportRepository;
//# sourceMappingURL=report.repository.d.ts.map