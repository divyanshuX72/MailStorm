/**
 * Validation Middleware
 * Uses Zod schemas to validate request body, params, and query
 */
import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
interface ValidationSchemas {
    body?: ZodSchema;
    params?: ZodSchema;
    query?: ZodSchema;
}
/**
 * Create a validation middleware from Zod schemas
 * Validates body, params, and/or query independently
 */
export declare function validate(schemas: ValidationSchemas): (req: Request, _res: Response, next: NextFunction) => void;
/**
 * Shorthand — validate only the request body
 */
export declare function validateBody(schema: ZodSchema): (req: Request, _res: Response, next: NextFunction) => void;
/**
 * Shorthand — validate only the request params
 */
export declare function validateParams(schema: ZodSchema): (req: Request, _res: Response, next: NextFunction) => void;
/**
 * Shorthand — validate only the query string
 */
export declare function validateQuery(schema: ZodSchema): (req: Request, _res: Response, next: NextFunction) => void;
export {};
//# sourceMappingURL=validate.middleware.d.ts.map