"use strict";
/**
 * Main Agent — Routes
 * All routes mounted under /api/agents/main/
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const controller_1 = require("./controller");
const router = (0, express_1.Router)();
router.get('/status', controller_1.mainAgentController.getStatus);
router.get('/history', controller_1.mainAgentController.getHistory);
router.post('/execute', controller_1.mainAgentController.execute);
exports.default = router;
//# sourceMappingURL=routes.js.map