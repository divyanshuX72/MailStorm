/**
 * Agent System — Bootstrap
 * Imports all agent manifests to trigger self-registration,
 * then exports the registry for use by the router.
 */
import './email/manifest';
import './main/manifest';
import './lead/manifest';
import './crm/manifest';
import './proposal/manifest';
import './research/manifest';
import './meeting/manifest';
import './analytics/manifest';
export { agentRegistry } from './registry';
export type { AgentManifest, AgentCommand, AgentContext, AgentExecuteRequest, AgentExecuteResult, AgentPrompt, AgentPromptChoice, AutocompleteRequest, AutocompleteResult, AutocompleteSuggestion, AgentHistoryEntry, AgentStatus, } from './types';
//# sourceMappingURL=index.d.ts.map