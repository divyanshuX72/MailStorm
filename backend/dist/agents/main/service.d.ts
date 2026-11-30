/**
 * Main Agent — Service Layer
 * Orchestrator service that coordinates across agents
 */
import { AgentExecuteResult, AgentHistoryEntry } from '../types';
declare class MainAgentService {
    /**
     * Get status of all agents
     */
    getAllAgentStatuses(userId: string): Promise<{
        agentId: string;
        name: string;
        icon: string;
        status: "disabled" | "active" | "coming_soon";
        version: string;
        category: "operations" | "core" | "communication" | "sales" | "intelligence";
        commandCount: number;
        stats: Record<string, string | number>;
    }[]>;
    /**
     * Execute a plan command — creates a structured plan
     */
    executePlan(userId: string, planDescription: string): Promise<AgentExecuteResult>;
    /**
     * Execute a delegate command — routes task to appropriate agent
     */
    executeDelegate(userId: string, targetAgent: string, task: string): Promise<AgentExecuteResult>;
    /**
     * Get cross-agent history
     */
    getHistory(userId: string, limit?: number): Promise<AgentHistoryEntry[]>;
}
export declare const mainAgentService: MainAgentService;
export {};
//# sourceMappingURL=service.d.ts.map