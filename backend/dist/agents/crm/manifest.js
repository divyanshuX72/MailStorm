"use strict";
/**
 * CRM Agent — Manifest
 * Customer relationship management agent
 */
Object.defineProperty(exports, "__esModule", { value: true });
const registry_1 = require("../registry");
const crmManifest = {
    id: 'crm',
    name: 'CRM Agent',
    description: 'Manage customer relationships, sales pipeline, follow-ups, and business opportunities.',
    version: '0.1.0',
    status: 'coming_soon',
    icon: '🤝',
    category: 'sales',
    capabilities: [
        'Manage customer records',
        'Track sales pipeline',
        'Schedule follow-ups',
        'Manage opportunities',
        'Customer analytics',
    ],
    commands: [
        {
            name: '/customers',
            description: 'List and search customers',
            interactive: true,
        },
        {
            name: '/pipeline',
            description: 'View and manage sales pipeline',
            interactive: true,
        },
        {
            name: '/followup',
            description: 'Schedule and manage follow-ups',
            interactive: true,
        },
        {
            name: '/opportunities',
            description: 'Track business opportunities',
            interactive: true,
        },
        {
            name: '/back',
            description: 'Return to root prompt',
            aliases: ['/b'],
        },
    ],
};
registry_1.agentRegistry.register(crmManifest);
exports.default = crmManifest;
//# sourceMappingURL=manifest.js.map