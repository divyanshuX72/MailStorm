/**
 * Campaign Controller — Request Handlers
 */
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
declare class CampaignController {
    create(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    getAll(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    getById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    start(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    pause(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    resume(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    cancel(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    retryFailed(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    getProgress(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    getRecipients(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    delete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    duplicate(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    rerun(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
}
export declare const campaignController: CampaignController;
export {};
//# sourceMappingURL=campaign.controller.d.ts.map