/**
 * Template Controller — Request Handlers
 */
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
declare class TemplateController {
    /** POST /api/templates */
    create(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** GET /api/templates */
    getAll(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** GET /api/templates/:id */
    getById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** PUT /api/templates/:id */
    update(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** DELETE /api/templates/:id */
    delete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** POST /api/templates/preview */
    preview(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
}
export declare const templateController: TemplateController;
export {};
//# sourceMappingURL=template.controller.d.ts.map