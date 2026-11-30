"use strict";
/**
 * Validation Middleware
 * Uses Zod schemas to validate request body, params, and query
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
exports.validateBody = validateBody;
exports.validateParams = validateParams;
exports.validateQuery = validateQuery;
const zod_1 = require("zod");
/**
 * Create a validation middleware from Zod schemas
 * Validates body, params, and/or query independently
 */
function validate(schemas) {
    return (req, _res, next) => {
        try {
            if (schemas.body) {
                req.body = schemas.body.parse(req.body);
            }
            if (schemas.params) {
                req.params = schemas.params.parse(req.params);
            }
            if (schemas.query) {
                req.query = schemas.query.parse(req.query);
            }
            next();
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                next(error);
            }
            else {
                next(error);
            }
        }
    };
}
/**
 * Shorthand — validate only the request body
 */
function validateBody(schema) {
    return validate({ body: schema });
}
/**
 * Shorthand — validate only the request params
 */
function validateParams(schema) {
    return validate({ params: schema });
}
/**
 * Shorthand — validate only the query string
 */
function validateQuery(schema) {
    return validate({ query: schema });
}
//# sourceMappingURL=validate.middleware.js.map