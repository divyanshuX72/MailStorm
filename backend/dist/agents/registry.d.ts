/**
 * Agent Registry — Central Agent Discovery & Registration
 * Discovers and registers all available agents.
 * Agents register themselves by calling `registerAgent()`.
 */
import { AgentManifest } from './types';
declare class AgentRegistry {
    private agents;
    /**
     * Register an agent manifest
     */
    register(manifest: AgentManifest): void;
    /**
     * Get a specific agent by ID
     */
    get(agentId: string): AgentManifest | undefined;
    /**
     * List all registered agents
     */
    list(): AgentManifest[];
    /**
     * List only active agents
     */
    listActive(): AgentManifest[];
    /**
     * Check if an agent exists
     */
    has(agentId: string): boolean;
    /**
     * Get agent count
     */
    count(): number;
    /**
     * Get all agent IDs
     */
    ids(): string[];
    /**
     * Search agents by partial name or ID
     */
    search(query: string): AgentManifest[];
}
export declare const agentRegistry: AgentRegistry;
export {};
//# sourceMappingURL=registry.d.ts.map