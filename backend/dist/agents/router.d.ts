/**
 * Agent Router — Dynamic Route Mounting
 * Provides the top-level /api/agents/* endpoints:
 *   GET  /api/agents              — List all agents
 *   GET  /api/agents/:agentId     — Get agent details
 *
 * Per-agent sub-routes are mounted dynamically from each agent's routes file.
 */
declare const router: import("express-serve-static-core").Router;
export default router;
//# sourceMappingURL=router.d.ts.map