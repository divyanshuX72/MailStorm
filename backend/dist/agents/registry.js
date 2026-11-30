"use strict";
/**
 * Agent Registry — Central Agent Discovery & Registration
 * Discovers and registers all available agents.
 * Agents register themselves by calling `registerAgent()`.
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.agentRegistry = void 0;
const logger_1 = __importDefault(require("../utils/logger"));
class AgentRegistry {
    agents = new Map();
    /**
     * Register an agent manifest
     */
    register(manifest) {
        if (this.agents.has(manifest.id)) {
            logger_1.default.warn(`Agent "${manifest.id}" is already registered. Overwriting.`);
        }
        this.agents.set(manifest.id, manifest);
        logger_1.default.info(`Agent registered: ${manifest.name} (${manifest.id}) v${manifest.version} [${manifest.status}]`);
    }
    /**
     * Get a specific agent by ID
     */
    get(agentId) {
        return this.agents.get(agentId);
    }
    /**
     * List all registered agents
     */
    list() {
        return Array.from(this.agents.values());
    }
    /**
     * List only active agents
     */
    listActive() {
        return this.list().filter((a) => a.status === 'active');
    }
    /**
     * Check if an agent exists
     */
    has(agentId) {
        return this.agents.has(agentId);
    }
    /**
     * Get agent count
     */
    count() {
        return this.agents.size;
    }
    /**
     * Get all agent IDs
     */
    ids() {
        return Array.from(this.agents.keys());
    }
    /**
     * Search agents by partial name or ID
     */
    search(query) {
        const lower = query.toLowerCase();
        return this.list().filter((a) => a.id.toLowerCase().includes(lower) ||
            a.name.toLowerCase().includes(lower));
    }
}
// Singleton instance
exports.agentRegistry = new AgentRegistry();
//# sourceMappingURL=registry.js.map