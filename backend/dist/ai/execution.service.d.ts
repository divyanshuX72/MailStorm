/**
 * Execution Service — AI Command Executor
 * Calls existing backend services to execute validated AI commands.
 * NEVER implements email sending directly — only delegates to existing services.
 */
import { ResolvedSendEmail, ResolvedRunCampaign } from './validation.service';
export interface ExecutionResult {
    success: boolean;
    message: string;
    campaignId?: string;
    campaignName?: string;
    error?: string;
}
/**
 * Execute a validated send_email command.
 * 1. Creates a new campaign using campaignService.create()
 * 2. Starts the campaign using campaignService.start()
 */
export declare function executeSendEmail(userId: string, resolved: ResolvedSendEmail): Promise<ExecutionResult>;
/**
 * Execute a validated run_campaign command.
 * Starts an existing campaign using campaignService.start().
 */
export declare function executeRunCampaign(userId: string, resolved: ResolvedRunCampaign): Promise<ExecutionResult>;
//# sourceMappingURL=execution.service.d.ts.map