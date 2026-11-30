"use strict";
/**
 * Email Agent — Controller
 * Request handlers for all Email Agent API endpoints
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailAgentController = void 0;
const service_1 = require("./service");
const helpers_1 = require("../../utils/helpers");
class EmailAgentController {
    /**
     * GET /api/agents/email/templates
     * List all active templates
     */
    async getTemplates(req, res, next) {
        try {
            const userId = req.user.userId;
            const templates = await service_1.emailAgentService.getTemplates(userId);
            (0, helpers_1.sendSuccess)(res, { templates, count: templates.length }, 'Templates loaded');
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * GET /api/agents/email/groups
     * List all contact groups with counts
     */
    async getGroups(req, res, next) {
        try {
            const userId = req.user.userId;
            const groups = await service_1.emailAgentService.getGroups(userId);
            (0, helpers_1.sendSuccess)(res, { groups, count: groups.length }, 'Contact groups loaded');
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * GET /api/agents/email/smtp
     * List all enabled SMTP accounts
     */
    async getSmtp(req, res, next) {
        try {
            const userId = req.user.userId;
            const smtpAccounts = await service_1.emailAgentService.getSmtpAccounts(userId);
            (0, helpers_1.sendSuccess)(res, { smtpAccounts, count: smtpAccounts.length }, 'SMTP accounts loaded');
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * GET /api/agents/email/campaigns
     * List campaigns (optionally filter by status)
     */
    async getCampaigns(req, res, next) {
        try {
            const userId = req.user.userId;
            const status = req.query.status;
            const campaigns = await service_1.emailAgentService.getCampaigns(userId, status);
            (0, helpers_1.sendSuccess)(res, { campaigns, count: campaigns.length }, 'Campaigns loaded');
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * GET /api/agents/email/status
     * Get email agent status and statistics
     */
    async getStatus(req, res, next) {
        try {
            const userId = req.user.userId;
            const stats = await service_1.emailAgentService.getStats(userId);
            (0, helpers_1.sendSuccess)(res, {
                agentId: 'email',
                name: 'Email Agent',
                status: 'active',
                stats,
            }, 'Email agent status');
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * GET /api/agents/email/history
     * Get recent email operations
     */
    async getHistory(req, res, next) {
        try {
            const userId = req.user.userId;
            const limit = parseInt(req.query.limit) || 10;
            const history = await service_1.emailAgentService.getHistory(userId, limit);
            (0, helpers_1.sendSuccess)(res, { history, count: history.length }, 'Email history loaded');
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * GET /api/agents/email/autocomplete
     * Get autocomplete suggestions
     */
    async getAutocomplete(req, res, next) {
        try {
            const userId = req.user.userId;
            const partial = req.query.q || '';
            const context = req.query.context;
            const result = await service_1.emailAgentService.getAutocomplete(userId, partial, context);
            (0, helpers_1.sendSuccess)(res, result, 'Autocomplete suggestions');
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * POST /api/agents/email/execute
     * Execute an email agent command
     *
     * Body can contain:
     * - { command: "natural language text" } → sends to AI parser
     * - { action: "send", params: { templateId, groupName, smtpAccountId } } → direct execution
     * - { action: "run_campaign", params: { campaignId } } → starts a campaign
     */
    async execute(req, res, next) {
        try {
            const userId = req.user.userId;
            const { command, action, params } = req.body;
            // Direct execution with structured params
            if (action === 'send' && params?.templateId && params?.groupName && params?.smtpAccountId) {
                const result = await service_1.emailAgentService.executeSend(userId, {
                    templateId: params.templateId,
                    groupName: params.groupName,
                    smtpAccountId: params.smtpAccountId,
                });
                (0, helpers_1.sendSuccess)(res, result, result.message);
                return;
            }
            if (action === 'run_campaign' && params?.campaignId) {
                const result = await service_1.emailAgentService.executeRunCampaign(userId, params.campaignId);
                (0, helpers_1.sendSuccess)(res, result, result.message);
                return;
            }
            // Natural language command → delegate to existing AI pipeline
            if (command && typeof command === 'string') {
                // Import the existing AI pipeline
                const { processCommand } = await Promise.resolve().then(() => __importStar(require('../../ai/openrouter.service')));
                const { validateCommand } = await Promise.resolve().then(() => __importStar(require('../../ai/validation.service')));
                const { executeSendEmail, executeRunCampaign } = await Promise.resolve().then(() => __importStar(require('../../ai/execution.service')));
                const parseResult = await processCommand(userId, command);
                if (!parseResult.success || !parseResult.command) {
                    (0, helpers_1.sendSuccess)(res, {
                        success: false,
                        message: parseResult.error || 'Unable to understand command',
                        stage: 'parsing',
                    }, 'Command not understood');
                    return;
                }
                const validationResult = await validateCommand(userId, parseResult.command);
                if (!validationResult.valid) {
                    (0, helpers_1.sendSuccess)(res, {
                        success: false,
                        message: validationResult.errors.join('. '),
                        stage: 'validation',
                        parsedCommand: parseResult.command,
                    }, 'Validation failed');
                    return;
                }
                // Execute
                let executionResult;
                if (validationResult.resolved.action === 'send_email') {
                    executionResult = await executeSendEmail(userId, validationResult.resolved);
                }
                else if (validationResult.resolved.action === 'run_campaign') {
                    executionResult = await executeRunCampaign(userId, validationResult.resolved);
                }
                else if (validationResult.resolved.action === 'reply') {
                    executionResult = {
                        success: true,
                        message: validationResult.resolved.message,
                    };
                }
                else {
                    (0, helpers_1.sendError)(res, 'Unknown action', 400);
                    return;
                }
                (0, helpers_1.sendSuccess)(res, {
                    success: executionResult.success,
                    message: executionResult.message,
                    data: executionResult,
                    meta: {
                        agentId: 'email',
                        action: validationResult.resolved.action,
                        timestamp: new Date().toISOString(),
                    },
                }, executionResult.message);
                return;
            }
            (0, helpers_1.sendError)(res, 'Invalid request. Provide either { command: "..." } or { action: "...", params: { ... } }', 400);
        }
        catch (error) {
            next(error);
        }
    }
}
exports.emailAgentController = new EmailAgentController();
//# sourceMappingURL=controller.js.map