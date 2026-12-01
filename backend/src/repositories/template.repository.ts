/**
 * Template Repository — Database Access Layer
 */

import prisma from '../config/database';
import { Prisma, Template } from '@prisma/client';

const STORED_FILE_SELECT = {
  id: true,
  originalName: true,
  safeName: true,
  mimeType: true,
  size: true,
  deliveryMode: true,
  accessType: true,
  downloadToken: true,
  expiresAt: true,
  downloadCount: true,
  createdAt: true,
} as const;

export class TemplateRepository {
  async create(data: Prisma.TemplateCreateInput): Promise<Template> {
    return prisma.template.create({ data });
  }

  async findById(id: string) {
    return prisma.template.findUnique({
      where: { id },
      include: { storedFiles: { select: STORED_FILE_SELECT, orderBy: { createdAt: 'asc' } } },
    });
  }

  async findAll(params: {
    skip: number;
    take: number;
    where?: Prisma.TemplateWhereInput;
    orderBy?: Prisma.TemplateOrderByWithRelationInput;
  }) {
    const [templates, total] = await Promise.all([
      prisma.template.findMany({
        skip: params.skip,
        take: params.take,
        where: params.where,
        orderBy: params.orderBy,
        include: { storedFiles: { select: STORED_FILE_SELECT, orderBy: { createdAt: 'asc' } } },
      }),
      prisma.template.count({ where: params.where }),
    ]);
    return { templates, total };
  }

  async update(id: string, data: Prisma.TemplateUpdateInput): Promise<Template> {
    return prisma.template.update({ where: { id }, data });
  }

  async delete(id: string): Promise<Template> {
    return prisma.template.delete({ where: { id } });
  }

  async count(userId: string): Promise<number> {
    return prisma.template.count({ where: { userId } });
  }
}

export const templateRepository = new TemplateRepository();
