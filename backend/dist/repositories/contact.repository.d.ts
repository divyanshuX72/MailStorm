/**
 * Contact Repository — Database Access Layer
 */
import { Prisma, Contact } from '@prisma/client';
export declare class ContactRepository {
    create(data: Prisma.ContactCreateInput): Promise<Contact>;
    createMany(data: Prisma.ContactCreateManyInput[]): Promise<number>;
    findById(id: string): Promise<Contact | null>;
    findByEmailAndUser(email: string, userId: string): Promise<Contact | null>;
    findAll(params: {
        skip: number;
        take: number;
        where?: Prisma.ContactWhereInput;
        orderBy?: Prisma.ContactOrderByWithRelationInput;
    }): Promise<{
        contacts: {
            status: import(".prisma/client").$Enums.ContactStatus;
            id: string;
            email: string;
            phone: string | null;
            company: string | null;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            firstName: string | null;
            lastName: string | null;
            tags: string | null;
            groupName: string | null;
            isSubscribed: boolean;
            metadata: string | null;
            source: string | null;
        }[];
        total: number;
    }>;
    update(id: string, data: Prisma.ContactUpdateInput): Promise<Contact>;
    delete(id: string): Promise<Contact>;
    deleteMany(ids: string[], userId: string): Promise<number>;
    getGroups(userId: string): Promise<{
        name: string;
        count: number;
    }[]>;
    resolveGroupName(userId: string, inputName: string): Promise<string>;
    getTags(userId: string): Promise<string[]>;
    findByGroup(userId: string, groupName: string): Promise<Contact[]>;
    findByIds(ids: string[], userId: string): Promise<Contact[]>;
    count(userId: string, where?: Prisma.ContactWhereInput): Promise<number>;
}
export declare const contactRepository: ContactRepository;
//# sourceMappingURL=contact.repository.d.ts.map