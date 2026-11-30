"use strict";
/**
 * Route Index — Central Route Registry
 * All API routes are registered here
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_routes_1 = __importDefault(require("./auth.routes"));
const smtp_routes_1 = __importDefault(require("./smtp.routes"));
const contact_routes_1 = __importDefault(require("./contact.routes"));
const template_routes_1 = __importDefault(require("./template.routes"));
const campaign_routes_1 = __importDefault(require("./campaign.routes"));
const report_routes_1 = __importDefault(require("./report.routes"));
const ai_routes_1 = __importDefault(require("../ai/ai.routes"));
const router_1 = __importDefault(require("../agents/router"));
const router = (0, express_1.Router)();
// Health check endpoint
router.get('/health', (_req, res) => {
    res.json({
        success: true,
        message: 'Email Campaign Management API is running',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
    });
});
// Register route modules
router.use('/auth', auth_routes_1.default);
router.use('/smtp', smtp_routes_1.default);
router.use('/contacts', contact_routes_1.default);
router.use('/templates', template_routes_1.default);
router.use('/campaigns', campaign_routes_1.default);
router.use('/reports', report_routes_1.default);
router.use('/ai-command', ai_routes_1.default);
router.use('/agents', router_1.default);
exports.default = router;
//# sourceMappingURL=index.js.map