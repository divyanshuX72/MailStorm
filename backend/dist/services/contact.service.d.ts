/**
 * Contact Service — Business Logic
 * Handles contact management, import/export, and validation
 */
import { ContactInput, ContactImportResult, PaginatedResponse } from '../types';
import { Contact } from '@prisma/client';
declare class ContactService {
    /**
     * Create a single contact
     */
    create(userId: string, input: ContactInput): Promise<Contact>;
    /**
     * Get paginated contacts with search and filters
     */
    getAll(userId: string, query: any): Promise<PaginatedResponse<Contact>>;
    /**
     * Get a single contact
     */
    getById(id: string, userId: string): Promise<Contact>;
    /**
     * Update a contact
     */
    update(id: string, userId: string, input: Partial<ContactInput>): Promise<Contact>;
    /**
     * Delete a contact
     */
    delete(id: string, userId: string): Promise<void>;
    /**
     * Bulk delete contacts
     */
    bulkDelete(ids: string[], userId: string): Promise<number>;
    /**
     * Import contacts from Excel or CSV file
     */
    importContacts(userId: string, filePath: string, groupName?: string): Promise<ContactImportResult>;
    /**
     * Get available contact groups
     */
    getGroups(userId: string): Promise<{
        name: string;
        count: number;
    }[]>;
    /**
     * Get available tags
     */
    getTags(userId: string): Promise<string[]>;
    private logActivity;
}
export declare const contactService: ContactService;
export {};
//# sourceMappingURL=contact.service.d.ts.map