"use strict";
/**
 * Report Routes
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const report_controller_1 = require("../controllers/report.controller");
const auth_middleware_1 = require("../middleware/auth.middleware");
const router = (0, express_1.Router)();
router.use(auth_middleware_1.authenticate);
router.get('/dashboard', report_controller_1.reportController.getDashboard);
router.get('/campaign-history', report_controller_1.reportController.getCampaignHistory);
router.get('/daily', report_controller_1.reportController.getDailyReport);
router.get('/monthly', report_controller_1.reportController.getMonthlyReport);
router.get('/smtp-usage', report_controller_1.reportController.getSmtpUsage);
router.get('/activity-logs', report_controller_1.reportController.getActivityLogs);
router.get('/export/excel', report_controller_1.reportController.exportExcel);
exports.default = router;
//# sourceMappingURL=report.routes.js.map