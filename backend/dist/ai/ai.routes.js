"use strict";
/**
 * AI Routes — AI Command Endpoint
 * Completely isolated from existing route modules
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ai_controller_1 = require("./ai.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const rateLimiter_middleware_1 = require("../middleware/rateLimiter.middleware");
const router = (0, express_1.Router)();
// All AI routes require authentication
router.use(auth_middleware_1.authenticate);
// POST /api/ai-command — Process a natural language command
router.post('/', rateLimiter_middleware_1.emailLimiter, ai_controller_1.aiController.executeCommand);
exports.default = router;
//# sourceMappingURL=ai.routes.js.map