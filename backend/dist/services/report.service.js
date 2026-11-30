"use strict";
/**
 * Report Service — Business Logic
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.reportService = void 0;
const report_repository_1 = require("../repositories/report.repository");
const XLSX = __importStar(require("xlsx"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const env_1 = require("../config/env");
class ReportService {
    async getDashboardStats(userId) {
        return report_repository_1.reportRepository.getDashboardStats(userId);
    }
    async getCampaignHistory(userId, limit) {
        return report_repository_1.reportRepository.getCampaignHistory(userId, limit);
    }
    async getDailyReport(userId, days) {
        return report_repository_1.reportRepository.getDailyReport(userId, days);
    }
    async getMonthlyReport(userId, months) {
        return report_repository_1.reportRepository.getMonthlyReport(userId, months);
    }
    async getSmtpUsage(userId) {
        return report_repository_1.reportRepository.getSmtpUsage(userId);
    }
    async getActivityLogs(userId, limit) {
        return report_repository_1.reportRepository.getActivityLogs(userId, limit);
    }
    async getAllActivityLogs(params) {
        return report_repository_1.reportRepository.getAllActivityLogs(params);
    }
    /**
     * Export report data as Excel
     */
    async exportExcel(data, sheetName) {
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(data);
        // Auto-fit column widths
        const maxWidth = 30;
        const colWidths = Object.keys(data[0] || {}).map((key) => ({
            wch: Math.min(maxWidth, Math.max(key.length, ...data.map((row) => String(row[key] || '').length))),
        }));
        ws['!cols'] = colWidths;
        XLSX.utils.book_append_sheet(wb, ws, sheetName);
        const filename = `report-${Date.now()}.xlsx`;
        const filepath = path_1.default.join(env_1.env.UPLOAD_DIR, 'exports', filename);
        // Ensure export directory exists
        const exportDir = path_1.default.join(env_1.env.UPLOAD_DIR, 'exports');
        if (!fs_1.default.existsSync(exportDir)) {
            fs_1.default.mkdirSync(exportDir, { recursive: true });
        }
        XLSX.writeFile(wb, filepath);
        return filepath;
    }
}
exports.reportService = new ReportService();
//# sourceMappingURL=report.service.js.map