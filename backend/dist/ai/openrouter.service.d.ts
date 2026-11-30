/**
 * OpenRouter Service — LLM API Client
 * Sends commands to OpenRouter and receives structured JSON responses
 */
import { ParseResult } from './command.parser';
/**
 * Call the OpenRouter API with a user command and parse the response.
 * Retries once if the first response is invalid JSON.
 */
export declare function processCommand(userId: string, userCommand: string): Promise<ParseResult>;
//# sourceMappingURL=openrouter.service.d.ts.map