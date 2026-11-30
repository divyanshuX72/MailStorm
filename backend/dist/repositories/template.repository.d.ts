/**
 * Template Repository — Database Access Layer
 */
import { Prisma, Template } from '@prisma/client';
export declare class TemplateRepository {
    create(data: Prisma.TemplateCreateInput): Promise<Template>;
    findById(id: string): Promise<Template | null>;
    findAll(params: {
        skip: number;
        take: number;
        where?: Prisma.TemplateWhereInput;
        orderBy?: Prisma.TemplateOrderByWithRelationInput;
    }): Promise<{
        templates: {
            type: import(".prisma/client").$Enums.TemplateType;
            name: string;
            id: string;
            isActive: boolean;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            subject: string;
            htmlContent: string | null;
            textContent: string | null;
            variables: string | null;
            thumbnail: string | null;
        }[];
        total: number;
    }>;
    update(id: string, data: Prisma.TemplateUpdateInput): Promise<Template>;
    delete(id: string): Promise<Template>;
    count(userId: string): Promise<number>;
}
export declare const templateRepository: TemplateRepository;
//# sourceMappingURL=template.repository.d.ts.map