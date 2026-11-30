"use strict";
/**
 * Execution Service — AI Command Executor
 * Calls existing backend services to execute validated AI commands.
 * NEVER implements email sending directly — only delegates to existing services.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.executeSendEmail = executeSendEmail;
exports.executeRunCampaign = executeRunCampaign;
const campaign_service_1 = require("../services/campaign.service");
const template_repository_1 = require("../repositories/template.repository");
const logger_1 = __importDefault(require("../utils/logger"));
// ============================================
// EXECUTION
// ============================================
/**
 * Execute a validated send_email command.
 * 1. Creates a new campaign using campaignService.create()
 * 2. Starts the campaign using campaignService.start()
 */
async function executeSendEmail(userId, resolved) {
    try {
        // Fetch template to get subject line
        const template = await template_repository_1.templateRepository.findById(resolved.templateId);
        const subject = template?.subject || `${resolved.templateName}`;
        // Step 1: Create campaign via existing service
        const campaign = await campaign_service_1.campaignService.create(userId, {
            name: `AI: ${resolved.templateName} → ${resolved.groupName}`,
            subject,
            smtpAccountId: resolved.smtpAccountId,
            templateId: resolved.templateId,
            contactGroup: resolved.groupName,
        });
        logger_1.default.info(`AI created campaign: ${campaign.id} — "${campaign.name}"`);
        // Step 2: Start campaign via existing service
        await campaign_service_1.campaignService.start(campaign.id, userId);
        logger_1.default.info(`AI started campaign: ${campaign.id}`);
        return {
            success: true,
            message: `Campaign created and started: "${campaign.name}" — Sending ${resolved.templateName} to ${resolved.contactCount} contacts in ${resolved.groupName} via ${resolved.smtpName}`,
            campaignId: campaign.id,
            campaignName: campaign.name,
        };
    }
    catch (error) {
        logger_1.default.error('AI execution failed (send_email)', { error: error.message });
        return {
            success: false,
            message: 'Campaign execution failed',
            error: error.message,
        };
    }
}
/**
 * Execute a validated run_campaign command.
 * Starts an existing campaign using campaignService.start().
 */
async function executeRunCampaign(userId, resolved) {
    try {
        await campaign_service_1.campaignService.start(resolved.campaignId, userId);
        logger_1.default.info(`AI started existing campaign: ${resolved.campaignId} — "${resolved.campaignName}"`);
        return {
            success: true,
            message: `Campaign started: "${resolved.campaignName}"`,
            campaignId: resolved.campaignId,
            campaignName: resolved.campaignName,
        };
    }
    catch (error) {
        logger_1.default.error('AI execution failed (run_campaign)', { error: error.message });
        return {
            success: false,
            message: 'Campaign execution failed',
            error: error.message,
        };
    }
}
//# sourceMappingURL=execution.service.js.map