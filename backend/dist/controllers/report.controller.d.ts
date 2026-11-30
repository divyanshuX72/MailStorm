/**
 * Report Controller — Request Handlers
 */
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
declare class ReportController {
    getDashboard(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    getCampaignHistory(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    getDailyReport(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    getMonthlyReport(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    getSmtpUsage(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    getActivityLogs(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    exportExcel(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
}
export declare const reportController: ReportController;
export {};
//# sourceMappingURL=report.controller.d.ts.map