/**
 * Validation Service — Database Validation for AI Commands
 * Validates AI-parsed commands against real database records
 * Uses fuzzy matching (case-insensitive contains) to find the closest match
 */
import { AICommand, ReplyCommand } from './command.parser';
export interface ValidationResult {
    valid: boolean;
    errors: string[];
    resolved?: ResolvedSendEmail | ResolvedRunCampaign | ReplyCommand;
}
export interface ResolvedSendEmail {
    action: 'send_email';
    groupName: string;
    templateId: string;
    templateName: string;
    smtpAccountId: string;
    smtpName: string;
    contactCount: number;
}
export interface ResolvedRunCampaign {
    action: 'run_campaign';
    campaignId: string;
    campaignName: string;
    campaignStatus: string;
}
/**
 * Validate an AI command against the database.
 * Returns resolved IDs if valid, or specific error messages.
 */
export declare function validateCommand(userId: string, command: AICommand): Promise<ValidationResult>;
//# sourceMappingURL=validation.service.d.ts.map