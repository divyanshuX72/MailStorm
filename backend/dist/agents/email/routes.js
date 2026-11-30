"use strict";
/**
 * Email Agent — Routes
 * All routes are mounted under /api/agents/email/
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const controller_1 = require("./controller");
const router = (0, express_1.Router)();
// Data endpoints
router.get('/templates', controller_1.emailAgentController.getTemplates);
router.get('/groups', controller_1.emailAgentController.getGroups);
router.get('/smtp', controller_1.emailAgentController.getSmtp);
router.get('/campaigns', controller_1.emailAgentController.getCampaigns);
router.get('/status', controller_1.emailAgentController.getStatus);
router.get('/history', controller_1.emailAgentController.getHistory);
router.get('/autocomplete', controller_1.emailAgentController.getAutocomplete);
// Execution endpoint
router.post('/execute', controller_1.emailAgentController.execute);
exports.default = router;
//# sourceMappingURL=routes.js.map