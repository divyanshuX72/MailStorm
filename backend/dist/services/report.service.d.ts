/**
 * Report Service — Business Logic
 */
declare class ReportService {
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
    getDailyReport(userId: string, days?: number): Promise<{
        sent: number;
        failed: number;
        date: string;
    }[]>;
    getMonthlyReport(userId: string, months?: number): Promise<{
        sent: number;
        failed: number;
        month: string;
    }[]>;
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
    /**
     * Export report data as Excel
     */
    exportExcel(data: any[], sheetName: string): Promise<string>;
}
export declare const reportService: ReportService;
export {};
//# sourceMappingURL=report.service.d.ts.map