"use strict";
/**
 * Agent System — Bootstrap
 * Imports all agent manifests to trigger self-registration,
 * then exports the registry for use by the router.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.agentRegistry = void 0;
// Import all agent manifests — each one self-registers with the registry
require("./email/manifest");
require("./main/manifest");
require("./lead/manifest");
require("./crm/manifest");
require("./proposal/manifest");
require("./research/manifest");
require("./meeting/manifest");
require("./analytics/manifest");
// Re-export registry and types
var registry_1 = require("./registry");
Object.defineProperty(exports, "agentRegistry", { enumerable: true, get: function () { return registry_1.agentRegistry; } });
//# sourceMappingURL=index.js.map