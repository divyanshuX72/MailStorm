/**
 * Main Agent — Controller
 * Request handlers for the orchestrator agent
 */
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../types';
declare class MainAgentController {
    /**
     * GET /api/agents/main/status
     * Get status of all agents
     */
    getStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /**
     * GET /api/agents/main/history
     * Get cross-agent history
     */
    getHistory(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /**
     * POST /api/agents/main/execute
     * Execute a main agent command
     *
     * Body:
     * - { action: "plan", params: { description: "..." } }
     * - { action: "delegate", params: { agent: "email", task: "..." } }
     * - { action: "decide", params: { question: "..." } }
     * - { command: "natural language" }
     */
    execute(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
}
export declare const mainAgentController: MainAgentController;
export {};
//# sourceMappingURL=controller.d.ts.map