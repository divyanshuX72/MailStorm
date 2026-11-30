"use strict";
/**
 * Research Agent — Manifest
 * Market research and competitive intelligence agent
 */
Object.defineProperty(exports, "__esModule", { value: true });
const registry_1 = require("../registry");
const researchManifest = {
    id: 'research',
    name: 'Research Agent',
    description: 'Conduct market research, competitor analysis, and industry intelligence gathering.',
    version: '0.1.0',
    status: 'coming_soon',
    icon: '🔬',
    category: 'intelligence',
    capabilities: [
        'Company research and profiling',
        'Competitor analysis',
        'Market trend analysis',
        'Industry reports',
        'Export research data',
    ],
    commands: [
        {
            name: '/company',
            description: 'Research a specific company',
            interactive: true,
            requiresArgs: true,
        },
        {
            name: '/competitor',
            description: 'Analyze competitors',
            interactive: true,
            requiresArgs: true,
        },
        {
            name: '/market',
            description: 'Analyze market trends',
            interactive: true,
            requiresArgs: true,
        },
        {
            name: '/industry',
            description: 'Get industry overview and insights',
            interactive: true,
            requiresArgs: true,
        },
        {
            name: '/export',
            description: 'Export research data',
            interactive: true,
        },
        {
            name: '/back',
            description: 'Return to root prompt',
            aliases: ['/b'],
        },
    ],
};
registry_1.agentRegistry.register(researchManifest);
exports.default = researchManifest;
//# sourceMappingURL=manifest.js.map