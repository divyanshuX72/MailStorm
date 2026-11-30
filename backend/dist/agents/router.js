"use strict";
/**
 * Agent Router — Dynamic Route Mounting
 * Provides the top-level /api/agents/* endpoints:
 *   GET  /api/agents              — List all agents
 *   GET  /api/agents/:agentId     — Get agent details
 *
 * Per-agent sub-routes are mounted dynamically from each agent's routes file.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const index_1 = require("./index");
const auth_middleware_1 = require("../middleware/auth.middleware");
const helpers_1 = require("../utils/helpers");
// Import per-agent route modules
const routes_1 = __importDefault(require("./email/routes"));
const routes_2 = __importDefault(require("./main/routes"));
const routes_3 = require("./stub/routes");
const router = (0, express_1.Router)();
// ============================================
// ALL AGENT ROUTES REQUIRE AUTHENTICATION
// ============================================
router.use(auth_middleware_1.authenticate);
// ============================================
// AGENT DISCOVERY ENDPOINTS
// ============================================
/**
 * GET /api/agents
 * List all registered agents with their metadata
 */
router.get('/', (_req, res) => {
    const agents = index_1.agentRegistry.list().map((agent) => ({
        id: agent.id,
        name: agent.name,
        description: agent.description,
        version: agent.version,
        status: agent.status,
        icon: agent.icon,
        category: agent.category,
        commandCount: agent.commands.length,
        capabilities: agent.capabilities,
    }));
    (0, helpers_1.sendSuccess)(res, {
        agents,
        total: agents.length,
        active: agents.filter((a) => a.status === 'active').length,
        comingSoon: agents.filter((a) => a.status === 'coming_soon').length,
    }, `${agents.length} agents registered`);
});
/**
 * GET /api/agents/:agentId
 * Get detailed information about a specific agent
 */
router.get('/:agentId', (req, res) => {
    const agentId = req.params.agentId;
    const agent = index_1.agentRegistry.get(agentId);
    if (!agent) {
        (0, helpers_1.sendError)(res, `Agent "${agentId}" not found. Available: ${index_1.agentRegistry.ids().join(', ')}`, 404);
        return;
    }
    (0, helpers_1.sendSuccess)(res, agent, `Agent: ${agent.name}`);
});
// ============================================
// PER-AGENT SUB-ROUTES
// ============================================
// Active agents — full route modules
router.use('/email', routes_1.default);
router.use('/main', routes_2.default);
// Stub agents — generic "coming_soon" handlers
router.use('/lead', (0, routes_3.stubRoutes)('lead'));
router.use('/crm', (0, routes_3.stubRoutes)('crm'));
router.use('/proposal', (0, routes_3.stubRoutes)('proposal'));
router.use('/research', (0, routes_3.stubRoutes)('research'));
router.use('/meeting', (0, routes_3.stubRoutes)('meeting'));
router.use('/analytics', (0, routes_3.stubRoutes)('analytics'));
// ============================================
// CATCH-ALL FOR UNKNOWN AGENTS
// ============================================
router.all('/:agentId/*', (req, res) => {
    const agentId = req.params.agentId;
    if (!index_1.agentRegistry.has(agentId)) {
        (0, helpers_1.sendError)(res, `Agent "${agentId}" not found. Available: ${index_1.agentRegistry.ids().join(', ')}`, 404);
    }
    else {
        (0, helpers_1.sendError)(res, `Endpoint not found for agent "${agentId}"`, 404);
    }
});
exports.default = router;
//# sourceMappingURL=router.js.map