/**
 * AI Controller — Request Handler for AI Commands
 * Orchestrates the full pipeline: LLM → Parse → Validate → Execute
 */
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
declare class AIController {
    /**
     * POST /api/ai-command
     * Process a natural language command through the AI pipeline
     */
    executeCommand(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
}
export declare const aiController: AIController;
export {};
//# sourceMappingURL=ai.controller.d.ts.map