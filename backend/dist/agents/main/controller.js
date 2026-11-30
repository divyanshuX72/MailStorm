"use strict";
/**
 * Main Agent — Controller
 * Request handlers for the orchestrator agent
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.mainAgentController = void 0;
const service_1 = require("./service");
const helpers_1 = require("../../utils/helpers");
class MainAgentController {
    /**
     * GET /api/agents/main/status
     * Get status of all agents
     */
    async getStatus(req, res, next) {
        try {
            const userId = req.user.userId;
            const statuses = await service_1.mainAgentService.getAllAgentStatuses(userId);
            (0, helpers_1.sendSuccess)(res, {
                agentId: 'main',
                name: 'Main Agent',
                status: 'active',
                agents: statuses,
            }, 'All agent statuses');
        }
        catch (error) {
            next(error);
        }
    }
    /**
     * GET /api/agents/main/history
     * Get cross-agent history
     */
    async getHistory(req, res, next) {
        try {
            const userId = req.user.userId;
            const limit = parseInt(req.query.limit) || 15;
            const history = await service_1.mainAgentService.getHistory(userId, limit);
            (0, helpers_1.sendSuccess)(res, { history, count: history.length }, 'Cross-agent history');
        }
        catch (error) {
            next(error);
        }
    }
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
    async execute(req, res, next) {
        try {
            const userId = req.user.userId;
            const { action, params, command } = req.body;
            if (action === 'plan' && params?.description) {
                const result = await service_1.mainAgentService.executePlan(userId, params.description);
                (0, helpers_1.sendSuccess)(res, result, result.message);
                return;
            }
            if (action === 'delegate' && params?.agent && params?.task) {
                const result = await service_1.mainAgentService.executeDelegate(userId, params.agent, params.task);
                (0, helpers_1.sendSuccess)(res, result, result.message);
                return;
            }
            if (action === 'status') {
                const statuses = await service_1.mainAgentService.getAllAgentStatuses(userId);
                (0, helpers_1.sendSuccess)(res, { agents: statuses }, 'Agent statuses');
                return;
            }
            // Natural language — for now return a structured response
            if (command && typeof command === 'string') {
                (0, helpers_1.sendSuccess)(res, {
                    success: true,
                    message: `Main Agent received: "${command}"`,
                    data: {
                        interpretation: command,
                        suggestedAction: 'delegate',
                        note: 'Natural language processing will route to the appropriate agent',
                    },
                    meta: {
                        agentId: 'main',
                        action: 'natural_language',
                        timestamp: new Date().toISOString(),
                    },
                }, 'Command received');
                return;
            }
            (0, helpers_1.sendError)(res, 'Invalid request. Provide { action, params } or { command }', 400);
        }
        catch (error) {
            next(error);
        }
    }
}
exports.mainAgentController = new MainAgentController();
//# sourceMappingURL=controller.js.map