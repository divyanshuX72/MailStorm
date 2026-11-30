"use strict";
/**
 * Stub Agent Routes — Generic "Coming Soon" Handlers
 * Used for agents that are registered but don't have full implementations yet.
 * Returns structured responses so the CLI can display proper messaging.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.stubRoutes = stubRoutes;
const express_1 = require("express");
const registry_1 = require("../registry");
const helpers_1 = require("../../utils/helpers");
/**
 * Create a stub router for a coming_soon agent.
 * All endpoints return structured "coming soon" responses.
 */
function stubRoutes(agentId) {
    const router = (0, express_1.Router)();
    // GET /api/agents/:agentId/status
    router.get('/status', (_req, res) => {
        const agent = registry_1.agentRegistry.get(agentId);
        (0, helpers_1.sendSuccess)(res, {
            agentId,
            name: agent?.name || agentId,
            icon: agent?.icon || '🔧',
            status: 'coming_soon',
            message: `${agent?.name || agentId} is under development and will be available in a future release.`,
            commands: agent?.commands.map((c) => ({
                name: c.name,
                description: c.description,
                status: 'coming_soon',
            })) || [],
        }, `${agent?.name || agentId} — Coming Soon`);
    });
    // GET /api/agents/:agentId/history
    router.get('/history', (_req, res) => {
        (0, helpers_1.sendSuccess)(res, {
            history: [],
            count: 0,
            message: 'No history available — agent is under development.',
        }, 'No history');
    });
    // GET /api/agents/:agentId/autocomplete
    router.get('/autocomplete', (_req, res) => {
        const agent = registry_1.agentRegistry.get(agentId);
        (0, helpers_1.sendSuccess)(res, {
            suggestions: (agent?.commands || []).map((c) => ({
                value: c.name,
                label: c.name,
                description: `${c.description} (coming soon)`,
                category: 'command',
            })),
        }, 'Command suggestions');
    });
    // POST /api/agents/:agentId/execute
    router.post('/execute', (_req, res) => {
        const agent = registry_1.agentRegistry.get(agentId);
        (0, helpers_1.sendSuccess)(res, {
            success: false,
            message: `${agent?.name || agentId} is under development. This feature will be available in a future release.`,
            data: {
                agentId,
                status: 'coming_soon',
                availableAgents: registry_1.agentRegistry.listActive().map((a) => ({
                    id: a.id,
                    name: a.name,
                    icon: a.icon,
                })),
            },
            meta: {
                agentId,
                action: 'execute',
                timestamp: new Date().toISOString(),
            },
        }, `${agent?.name || agentId} — Coming Soon`);
    });
    // Catch-all for any other sub-routes
    router.all('/*', (_req, res) => {
        const agent = registry_1.agentRegistry.get(agentId);
        (0, helpers_1.sendSuccess)(res, {
            agentId,
            status: 'coming_soon',
            message: `${agent?.name || agentId} is under development.`,
        }, 'Coming Soon');
    });
    return router;
}
//# sourceMappingURL=routes.js.map