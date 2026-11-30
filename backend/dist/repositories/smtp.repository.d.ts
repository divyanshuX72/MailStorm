/**
 * SMTP Repository — Database Access Layer
 */
import { Prisma, SmtpAccount } from '@prisma/client';
export declare class SmtpRepository {
    create(data: Prisma.SmtpAccountCreateInput): Promise<SmtpAccount>;
    findById(id: string): Promise<SmtpAccount | null>;
    findByUserId(userId: string): Promise<SmtpAccount[]>;
    findDefault(userId: string): Promise<SmtpAccount | null>;
    findEnabled(userId: string): Promise<SmtpAccount[]>;
    update(id: string, data: Prisma.SmtpAccountUpdateInput): Promise<SmtpAccount>;
    delete(id: string): Promise<SmtpAccount>;
    clearDefault(userId: string): Promise<void>;
    setDefault(id: string, userId: string): Promise<SmtpAccount>;
    incrementSentCount(id: string): Promise<void>;
    resetHourlyCount(id: string): Promise<void>;
    resetDailyCount(id: string): Promise<void>;
    count(userId: string): Promise<number>;
}
export declare const smtpRepository: SmtpRepository;
//# sourceMappingURL=smtp.repository.d.ts.map