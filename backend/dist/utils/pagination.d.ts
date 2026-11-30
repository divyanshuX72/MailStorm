/**
 * Pagination Utility
 * Standardized pagination handling for all list endpoints
 */
export interface PaginationParams {
    page: number;
    limit: number;
    skip: number;
}
export interface PaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
}
/**
 * Parse and validate pagination query parameters
 */
export declare function parsePagination(query: {
    page?: string | number;
    limit?: string | number;
}): PaginationParams;
/**
 * Generate pagination metadata from results
 */
export declare function createPaginationMeta(total: number, page: number, limit: number): PaginationMeta;
/**
 * Parse sort parameters with validation against allowed fields
 */
export declare function parseSort(sortBy: string | undefined, sortOrder: string | undefined, allowedFields: string[]): {
    field: string;
    order: 'asc' | 'desc';
};
//# sourceMappingURL=pagination.d.ts.map