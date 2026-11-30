/**
 * Email Agent — Controller
 * Request handlers for all Email Agent API endpoints
 */
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types';
declare class EmailAgentController {
    /**
     * GET /api/agents/email/templates
     * List all active templates
     */
    getTemplates(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /**
     * GET /api/agents/email/groups
     * List all contact groups with counts
     */
    getGroups(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /**
     * GET /api/agents/email/smtp
     * List all enabled SMTP accounts
     */
    getSmtp(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /**
     * GET /api/agents/email/campaigns
     * List campaigns (optionally filter by status)
     */
    getCampaigns(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /**
     * GET /api/agents/email/status
     * Get email agent status and statistics
     */
    getStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /**
     * GET /api/agents/email/history
     * Get recent email operations
     */
    getHistory(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /**
     * GET /api/agents/email/autocomplete
     * Get autocomplete suggestions
     */
    getAutocomplete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /**
     * POST /api/agents/email/execute
     * Execute an email agent command
     *
     * Body can contain:
     * - { command: "natural language text" } → sends to AI parser
     * - { action: "send", params: { templateId, groupName, smtpAccountId } } → direct execution
     * - { action: "run_campaign", params: { campaignId } } → starts a campaign
     */
    execute(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
}
export declare const emailAgentController: EmailAgentController;
export {};
//# sourceMappingURL=controller.d.ts.map