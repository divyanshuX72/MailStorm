/**
 * SMTP Controller — Request Handlers
 */
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
declare class SmtpController {
    /** POST /api/smtp */
    create(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** GET /api/smtp */
    getAll(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** GET /api/smtp/:id */
    getById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** PUT /api/smtp/:id */
    update(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** DELETE /api/smtp/:id */
    delete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** POST /api/smtp/:id/test */
    test(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** PATCH /api/smtp/:id/default */
    setDefault(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** PATCH /api/smtp/:id/toggle */
    toggleEnabled(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** GET /api/smtp/presets */
    getPresets(_req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
}
export declare const smtpController: SmtpController;
export {};
//# sourceMappingURL=smtp.controller.d.ts.map