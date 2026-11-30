"use strict";
/**
 * Email Agent — Service Layer
 * Delegates to existing backend services. Contains ZERO business logic.
 * This is a pure orchestration layer that bridges the agent API to existing services.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailAgentService = void 0;
const database_1 = __importDefault(require("../../config/database"));
const template_repository_1 = require("../../repositories/template.repository");
const campaign_service_1 = require("../../services/campaign.service");
const logger_1 = __importDefault(require("../../utils/logger"));
class EmailAgentService {
    // ============================================
    // DATA FETCHING (for CLI to display)
    // ============================================
    /**
     * Fetch all templates for a user
     */
    async getTemplates(userId) {
        const templates = await database_1.default.template.findMany({
            where: { userId, isActive: true },
            select: {
                id: true,
                name: true,
                subject: true,
                type: true,
                createdAt: true,
                updatedAt: true,
            },
            orderBy: { updatedAt: 'desc' },
        });
        return templates;
    }
    /**
     * Fetch all contact groups for a user with contact counts
     */
    async getGroups(userId) {
        const groups = await database_1.default.contact.groupBy({
            by: ['groupName'],
            where: {
                userId,
                groupName: { not: null },
                NOT: { groupName: '' },
                status: 'ACTIVE',
                isSubscribed: true,
            },
            _count: { id: true },
        });
        return groups
            .filter((g) => g.groupName)
            .map((g) => ({
            name: g.groupName,
            contactCount: g._count.id,
        }))
            .sort((a, b) => a.name.localeCompare(b.name));
    }
    /**
     * Fetch all enabled SMTP accounts for a user
     */
    async getSmtpAccounts(userId) {
        const accounts = await database_1.default.smtpAccount.findMany({
            where: { userId, isEnabled: true },
            select: {
                id: true,
                name: true,
                host: true,
                port: true,
                fromEmail: true,
                fromName: true,
                provider: true,
                isDefault: true,
                isEnabled: true,
            },
            orderBy: { isDefault: 'desc' },
        });
        return accounts;
    }
    /**
     * Fetch campaigns for a user
     */
    async getCampaigns(userId, status) {
        const where = { userId };
        if (status) {
            where.status = status;
        }
        const campaigns = await database_1.default.campaign.findMany({
            where,
            select: {
                id: true,
                name: true,
                subject: true,
                status: true,
                totalRecipients: true,
                sent: true,
                failed: true,
                contactGroup: true,
                createdAt: true,
                startedAt: true,
                completedAt: true,
                template: { select: { name: true } },
                smtpAccount: { select: { name: true } },
            },
            orderBy: { createdAt: 'desc' },
            take: 20,
        });
        return campaigns;
    }
    /**
     * Get email agent stats
     */
    async getStats(userId) {
        const [templateCount, groupCount, smtpCount, campaignCount, totalSent, totalFailed,] = await Promise.all([
            database_1.default.template.count({ where: { userId, isActive: true } }),
            database_1.default.contact.groupBy({
                by: ['groupName'],
                where: { userId, groupName: { not: null }, NOT: { groupName: '' } },
            }).then((g) => g.length),
            database_1.default.smtpAccount.count({ where: { userId, isEnabled: true } }),
            database_1.default.campaign.count({ where: { userId } }),
            database_1.default.campaign.aggregate({ where: { userId }, _sum: { sent: true } }),
            database_1.default.campaign.aggregate({ where: { userId }, _sum: { failed: true } }),
        ]);
        return {
            templates: templateCount,
            groups: groupCount,
            smtpAccounts: smtpCount,
            campaigns: campaignCount,
            totalSent: totalSent._sum.sent || 0,
            totalFailed: totalFailed._sum.failed || 0,
            successRate: (totalSent._sum.sent || 0) > 0
                ? Math.round(((totalSent._sum.sent || 0) / ((totalSent._sum.sent || 0) + (totalFailed._sum.failed || 0))) * 100)
                : 0,
        };
    }
    // ============================================
    // COMMAND EXECUTION
    // ============================================
    /**
     * Execute a send email command with resolved parameters
     */
    async executeSend(userId, params) {
        try {
            // Fetch template for subject
            const template = await template_repository_1.templateRepository.findById(params.templateId);
            if (!template) {
                return { success: false, message: 'Template not found', error: 'Template not found' };
            }
            // Create campaign via existing service
            const campaign = await campaign_service_1.campaignService.create(userId, {
                name: `CLI: ${template.name} → ${params.groupName}`,
                subject: template.subject,
                smtpAccountId: params.smtpAccountId,
                templateId: params.templateId,
                contactGroup: params.groupName,
            });
            // Start campaign
            await campaign_service_1.campaignService.start(campaign.id, userId);
            logger_1.default.info(`Email Agent: Campaign created and started — ${campaign.id}`);
            return {
                success: true,
                message: `Campaign "${campaign.name}" created and started successfully`,
                data: {
                    campaignId: campaign.id,
                    campaignName: campaign.name,
                    templateName: template.name,
                    groupName: params.groupName,
                },
                meta: {
                    agentId: 'email',
                    action: 'send',
                    timestamp: new Date().toISOString(),
                },
            };
        }
        catch (error) {
            logger_1.default.error('Email Agent: Send failed', { error: error.message });
            return {
                success: false,
                message: 'Failed to send email campaign',
                error: error.message,
            };
        }
    }
    /**
     * Execute a run campaign command
     */
    async executeRunCampaign(userId, campaignId) {
        try {
            await campaign_service_1.campaignService.start(campaignId, userId);
            const campaign = await database_1.default.campaign.findUnique({
                where: { id: campaignId },
                select: { name: true, totalRecipients: true },
            });
            return {
                success: true,
                message: `Campaign "${campaign?.name}" started successfully`,
                data: { campaignId, campaignName: campaign?.name },
                meta: {
                    agentId: 'email',
                    action: 'run_campaign',
                    timestamp: new Date().toISOString(),
                },
            };
        }
        catch (error) {
            logger_1.default.error('Email Agent: Run campaign failed', { error: error.message });
            return {
                success: false,
                message: 'Failed to start campaign',
                error: error.message,
            };
        }
    }
    // ============================================
    // AUTOCOMPLETE
    // ============================================
    /**
     * Get autocomplete suggestions for the email agent
     */
    async getAutocomplete(userId, partial, context) {
        const lower = partial.toLowerCase();
        const suggestions = [];
        // Get data based on context
        if (!context || context === 'template') {
            const templates = await this.getTemplates(userId);
            templates
                .filter((t) => t.name.toLowerCase().includes(lower))
                .forEach((t) => {
                suggestions.push({
                    value: t.id,
                    label: t.name,
                    description: t.subject,
                    category: 'template',
                });
            });
        }
        if (!context || context === 'group') {
            const groups = await this.getGroups(userId);
            groups
                .filter((g) => g.name.toLowerCase().includes(lower))
                .forEach((g) => {
                suggestions.push({
                    value: g.name,
                    label: g.name,
                    description: `${g.contactCount} contacts`,
                    category: 'group',
                });
            });
        }
        if (!context || context === 'smtp') {
            const smtpAccounts = await this.getSmtpAccounts(userId);
            smtpAccounts
                .filter((s) => s.name.toLowerCase().includes(lower))
                .forEach((s) => {
                suggestions.push({
                    value: s.id,
                    label: s.name,
                    description: `${s.host}:${s.port}`,
                    category: 'smtp',
                });
            });
        }
        if (!context || context === 'campaign') {
            const campaigns = await this.getCampaigns(userId);
            campaigns
                .filter((c) => c.name.toLowerCase().includes(lower))
                .forEach((c) => {
                suggestions.push({
                    value: c.id,
                    label: c.name,
                    description: `Status: ${c.status}`,
                    category: 'campaign',
                });
            });
        }
        return { suggestions };
    }
    // ============================================
    // HISTORY
    // ============================================
    /**
     * Get recent campaign activity as history entries
     */
    async getHistory(userId, limit = 10) {
        const campaigns = await database_1.default.campaign.findMany({
            where: { userId },
            select: {
                id: true,
                name: true,
                status: true,
                sent: true,
                failed: true,
                totalRecipients: true,
                createdAt: true,
                startedAt: true,
                completedAt: true,
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
        return campaigns.map((c) => ({
            id: c.id,
            agentId: 'email',
            command: `Campaign: ${c.name}`,
            action: 'campaign',
            result: c.status === 'COMPLETED' ? 'success'
                : c.status === 'FAILED' ? 'error'
                    : 'pending',
            message: `${c.sent}/${c.totalRecipients} sent, ${c.failed} failed — ${c.status}`,
            timestamp: (c.startedAt || c.createdAt).toISOString(),
        }));
    }
}
exports.emailAgentService = new EmailAgentService();
//# sourceMappingURL=service.js.map