/**
 * Contact Controller — Request Handlers
 */
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../types';
declare class ContactController {
    /** POST /api/contacts */
    create(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** GET /api/contacts */
    getAll(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** GET /api/contacts/:id */
    getById(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** PUT /api/contacts/:id */
    update(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** DELETE /api/contacts/:id */
    delete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** POST /api/contacts/bulk-delete */
    bulkDelete(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** POST /api/contacts/import */
    import(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** GET /api/contacts/groups */
    getGroups(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
    /** GET /api/contacts/tags */
    getTags(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void>;
}
export declare const contactController: ContactController;
export {};
//# sourceMappingURL=contact.controller.d.ts.map