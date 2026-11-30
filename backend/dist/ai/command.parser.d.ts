/**
 * Command Parser — AI Response Parsing & Type Definitions
 * Extracts and validates structured JSON from LLM responses
 */
export interface SendEmailCommand {
    action: 'send_email';
    group: string;
    template: string;
    smtp: string;
}
export interface RunCampaignCommand {
    action: 'run_campaign';
    campaign: string;
}
export interface ReplyCommand {
    action: 'reply';
    message: string;
}
export type AICommand = SendEmailCommand | RunCampaignCommand | ReplyCommand;
export interface ParseResult {
    success: boolean;
    command?: AICommand;
    error?: string;
}
/**
 * Parse and validate the raw LLM response into a typed AICommand.
 */
export declare function parseAIResponse(raw: string): ParseResult;
//# sourceMappingURL=command.parser.d.ts.map