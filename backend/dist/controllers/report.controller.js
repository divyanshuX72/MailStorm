"use strict";
/**
 * Report Controller — Request Handlers
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportController = void 0;
const report_service_1 = require("../services/report.service");
const helpers_1 = require("../utils/helpers");
const pagination_1 = require("../utils/pagination");
class ReportController {
    async getDashboard(req, res, next) {
        try {
            const stats = await report_service_1.reportService.getDashboardStats(req.user.userId);
            (0, helpers_1.sendSuccess)(res, stats, 'Dashboard stats retrieved');
        }
        catch (error) {
            next(error);
        }
    }
    async getCampaignHistory(req, res, next) {
        try {
            const limit = Number(req.query.limit) || 10;
            const history = await report_service_1.reportService.getCampaignHistory(req.user.userId, limit);
            (0, helpers_1.sendSuccess)(res, history, 'Campaign history retrieved');
        }
        catch (error) {
            next(error);
        }
    }
    async getDailyReport(req, res, next) {
        try {
            const days = Number(req.query.days) || 30;
            const report = await report_service_1.reportService.getDailyReport(req.user.userId, days);
            (0, helpers_1.sendSuccess)(res, report, 'Daily report retrieved');
        }
        catch (error) {
            next(error);
        }
    }
    async getMonthlyReport(req, res, next) {
        try {
            const months = Number(req.query.months) || 12;
            const report = await report_service_1.reportService.getMonthlyReport(req.user.userId, months);
            (0, helpers_1.sendSuccess)(res, report, 'Monthly report retrieved');
        }
        catch (error) {
            next(error);
        }
    }
    async getSmtpUsage(req, res, next) {
        try {
            const usage = await report_service_1.reportService.getSmtpUsage(req.user.userId);
            (0, helpers_1.sendSuccess)(res, usage, 'SMTP usage retrieved');
        }
        catch (error) {
            next(error);
        }
    }
    async getActivityLogs(req, res, next) {
        try {
            const { skip, limit } = (0, pagination_1.parsePagination)(req.query);
            const result = await report_service_1.reportService.getAllActivityLogs({
                skip,
                take: limit,
                userId: req.user.userId,
                entity: req.query.entity,
                action: req.query.action,
            });
            (0, helpers_1.sendSuccess)(res, result, 'Activity logs retrieved');
        }
        catch (error) {
            next(error);
        }
    }
    async exportExcel(req, res, next) {
        try {
            const type = req.query.type || 'daily';
            let data;
            if (type === 'monthly') {
                data = await report_service_1.reportService.getMonthlyReport(req.user.userId);
            }
            else {
                data = await report_service_1.reportService.getDailyReport(req.user.userId);
            }
            if (data.length === 0) {
                res.status(404).json({ success: false, message: 'No data to export' });
                return;
            }
            const filepath = await report_service_1.reportService.exportExcel(data, `${type}-report`);
            res.download(filepath, `${type}-report.xlsx`, () => {
                // Clean up temp file after download
                try {
                    require('fs').unlinkSync(filepath);
                }
                catch { /* ignore */ }
            });
        }
        catch (error) {
            next(error);
        }
    }
}
exports.reportController = new ReportController();
//# sourceMappingURL=report.controller.js.map