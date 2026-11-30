"use strict";
/**
 * Pagination Utility
 * Standardized pagination handling for all list endpoints
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.parsePagination = parsePagination;
exports.createPaginationMeta = createPaginationMeta;
exports.parseSort = parseSort;
const constants_1 = require("./constants");
/**
 * Parse and validate pagination query parameters
 */
function parsePagination(query) {
    let page = Number(query.page) || constants_1.PAGINATION.DEFAULT_PAGE;
    let limit = Number(query.limit) || constants_1.PAGINATION.DEFAULT_LIMIT;
    // Enforce bounds
    if (page < 1)
        page = 1;
    if (limit < 1)
        limit = 1;
    if (limit > constants_1.PAGINATION.MAX_LIMIT)
        limit = constants_1.PAGINATION.MAX_LIMIT;
    const skip = (page - 1) * limit;
    return { page, limit, skip };
}
/**
 * Generate pagination metadata from results
 */
function createPaginationMeta(total, page, limit) {
    const totalPages = Math.ceil(total / limit);
    return {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
    };
}
/**
 * Parse sort parameters with validation against allowed fields
 */
function parseSort(sortBy, sortOrder, allowedFields) {
    const field = sortBy && allowedFields.includes(sortBy) ? sortBy : 'createdAt';
    const order = sortOrder === 'asc' ? 'asc' : 'desc';
    return { field, order };
}
//# sourceMappingURL=pagination.js.map