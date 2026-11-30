"use strict";
/**
 * Analytics Agent — Manifest
 * Business analytics and reporting agent
 */
Object.defineProperty(exports, "__esModule", { value: true });
const registry_1 = require("../registry");
const analyticsManifest = {
    id: 'analytics',
    name: 'Analytics Agent',
    description: 'View dashboards, generate reports, export data, and analyze business trends.',
    version: '0.1.0',
    status: 'coming_soon',
    icon: '📊',
    category: 'intelligence',
    capabilities: [
        'View business dashboards',
        'Generate custom reports',
        'Export analytics data',
        'Analyze trends over time',
        'Cross-agent analytics',
    ],
    commands: [
        {
            name: '/dashboard',
            description: 'View analytics dashboard',
        },
        {
            name: '/reports',
            description: 'Generate and view reports',
            interactive: true,
        },
        {
            name: '/export',
            description: 'Export analytics data to CSV/PDF',
            interactive: true,
        },
        {
            name: '/trends',
            description: 'Analyze trends over time',
            interactive: true,
            requiresArgs: true,
        },
        {
            name: '/back',
            description: 'Return to root prompt',
            aliases: ['/b'],
        },
    ],
};
registry_1.agentRegistry.register(analyticsManifest);
exports.default = analyticsManifest;
//# sourceMappingURL=manifest.js.map