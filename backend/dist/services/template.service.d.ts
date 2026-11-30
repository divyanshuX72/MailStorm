/**
 * Template Service — Business Logic
 */
import { TemplateInput, PaginatedResponse } from '../types';
import { Template } from '@prisma/client';
declare class TemplateService {
    /**
     * Create a new template
     */
    create(userId: string, input: TemplateInput): Promise<Template>;
    /**
     * Get all templates with pagination
     */
    getAll(userId: string, query: any): Promise<PaginatedResponse<Template>>;
    /**
     * Get a single template
     */
    getById(id: string, userId: string): Promise<Template>;
    /**
     * Update a template
     */
    update(id: string, userId: string, input: Partial<TemplateInput>): Promise<Template>;
    /**
     * Delete a template
     */
    delete(id: string, userId: string): Promise<void>;
    /**
     * Preview a template with sample data
     */
    preview(htmlContent: string, variables?: Record<string, string>): string;
    /**
     * Extract {{variable}} patterns from template content
     */
    private extractVariables;
    private logActivity;
}
export declare const templateService: TemplateService;
export {};
//# sourceMappingURL=template.service.d.ts.map