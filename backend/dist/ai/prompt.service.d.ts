/**
 * Prompt Service — System Prompt Builder
 * Constructs the system prompt sent to the LLM with dynamic context
 */
/**
 * Build the system prompt with dynamic context from the database.
 * Injects actual group names, template names, and SMTP account names
 * so the LLM can match user input more accurately.
 */
export declare function buildSystemPrompt(userId: string): Promise<string>;
//# sourceMappingURL=prompt.service.d.ts.map