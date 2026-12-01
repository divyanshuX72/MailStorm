/**
 * File Service — Persistent File Storage, Attachments & Download Links
 */

import crypto from 'crypto';
import path from 'path';
import prisma from '../config/database';
import { AppError } from '../utils/helpers';
import { env } from '../config/env';
import { FileAccessType, FileDeliveryMode } from '@prisma/client';

export const MAX_TOTAL_EMAIL_ATTACHMENT_BYTES = 20 * 1024 * 1024; // 20 MB total MIME attachment limit
export const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export interface StoredFileMetadata {
  id: string;
  userId: string;
  templateId: string | null;
  campaignId: string | null;
  originalName: string;
  safeName: string;
  mimeType: string;
  size: number;
  deliveryMode: FileDeliveryMode;
  accessType: FileAccessType;
  downloadToken: string;
  expiresAt: Date | null;
  downloadCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const FILE_METADATA_SELECT = {
  id: true,
  userId: true,
  templateId: true,
  campaignId: true,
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
  updatedAt: true,
} as const;

export function sanitizeFilename(rawName: string): string {
  const base = path.basename(rawName || 'file');
  const cleaned = base.replace(/[^\w.\-() ]+/g, '_').replace(/\s+/g, ' ').trim();
  return cleaned.slice(0, 180) || 'file';
}

const DEFAULT_PRODUCTION_PUBLIC_URL = 'https://mailstorm.techdwar.com';

export function getPublicBaseUrl(): string {
  const isProd = env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const rawUrl = isProd
    ? (env.PUBLIC_APP_URL || DEFAULT_PRODUCTION_PUBLIC_URL)
    : (env.PUBLIC_APP_URL || env.API_URL);

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new AppError(`Invalid PUBLIC_APP_URL configuration: "${rawUrl}"`, 500);
  }

  if (isProd) {
    if (parsed.protocol !== 'https:') {
      throw new AppError('PUBLIC_APP_URL must use https:// in production', 500);
    }
    if (
      parsed.hostname === 'localhost' ||
      parsed.hostname === '127.0.0.1' ||
      (parsed.hostname.endsWith('.vercel.app') && parsed.hostname.includes('-divyanshux72s-projects'))
    ) {
      throw new AppError(
        `PUBLIC_APP_URL (${parsed.origin}) must be the stable production domain, not localhost or a preview deployment URL`,
        500
      );
    }
  }

  return parsed.origin;
}

class FileService {
  /**
   * Upload one or more files to persistent DB storage
   */
  async uploadFiles(
    userId: string,
    files: Express.Multer.File[],
    options: {
      templateId?: string;
      campaignId?: string;
      deliveryMode?: FileDeliveryMode;
      accessType?: FileAccessType;
      expiresInDays?: number;
    }
  ): Promise<StoredFileMetadata[]> {
    if (!files || files.length === 0) {
      throw new AppError('No files provided', 400);
    }

    const deliveryMode = options.deliveryMode || 'ATTACHMENT';
    const accessType = options.accessType || 'PUBLIC';

    // Inline images must be image MIME types
    if (deliveryMode === 'INLINE_IMAGE') {
      for (const file of files) {
        if (!IMAGE_MIME_TYPES.has(file.mimetype)) {
          throw new AppError(`Inline image must be JPG, PNG, or WebP (${file.originalname})`, 400);
        }
      }
    }

    // Verify ownership if linking to template or campaign
    if (options.templateId) {
      const tpl = await prisma.template.findUnique({ where: { id: options.templateId } });
      if (!tpl || tpl.userId !== userId) {
        throw new AppError('Template not found', 404);
      }
    }
    if (options.campaignId) {
      const camp = await prisma.campaign.findUnique({ where: { id: options.campaignId } });
      if (!camp || camp.userId !== userId) {
        throw new AppError('Campaign not found', 404);
      }
    }

    // Check total attachment size limit when attaching to a campaign or template
    if (deliveryMode === 'ATTACHMENT' && (options.campaignId || options.templateId)) {
      const existing = await prisma.storedFile.findMany({
        where: {
          userId,
          deliveryMode: 'ATTACHMENT',
          ...(options.campaignId ? { campaignId: options.campaignId } : { templateId: options.templateId }),
        },
        select: { size: true },
      });
      const existingBytes = existing.reduce((sum, f) => sum + f.size, 0);
      const newBytes = files.reduce((sum, f) => sum + f.size, 0);
      if (existingBytes + newBytes > MAX_TOTAL_EMAIL_ATTACHMENT_BYTES) {
        throw new AppError(
          `Total email attachments exceed the 20 MB provider limit. Use "Add download link" for larger files.`,
          400
        );
      }
    }

    const expiresAt =
      accessType === 'EXPIRING'
        ? new Date(Date.now() + (options.expiresInDays || 7) * 24 * 60 * 60 * 1000)
        : null;

    const created: StoredFileMetadata[] = [];
    for (const file of files) {
      const safeName = sanitizeFilename(file.originalname);
      const downloadToken = crypto.randomBytes(24).toString('hex');

      const record = await prisma.storedFile.create({
        data: {
          userId,
          templateId: options.templateId || null,
          campaignId: options.campaignId || null,
          originalName: safeName,
          safeName,
          mimeType: file.mimetype,
          size: file.size,
          deliveryMode,
          accessType,
          downloadToken,
          expiresAt,
          content: new Uint8Array(file.buffer),
        },
        select: FILE_METADATA_SELECT,
      });

      created.push(record);
    }

    return created;
  }

  /**
   * List files owned by a user (optionally filtered by templateId or campaignId)
   */
  async listFiles(
    userId: string,
    filter?: { templateId?: string; campaignId?: string }
  ): Promise<StoredFileMetadata[]> {
    return prisma.storedFile.findMany({
      where: {
        userId,
        ...(filter?.templateId ? { templateId: filter.templateId } : {}),
        ...(filter?.campaignId ? { campaignId: filter.campaignId } : {}),
      },
      select: FILE_METADATA_SELECT,
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Update delivery mode or access/expiration settings for an owned file
   */
  async updateFile(
    id: string,
    userId: string,
    input: {
      deliveryMode?: FileDeliveryMode;
      accessType?: FileAccessType;
      expiresInDays?: number;
    }
  ): Promise<StoredFileMetadata> {
    const existing = await prisma.storedFile.findUnique({
      where: { id },
      select: FILE_METADATA_SELECT,
    });
    if (!existing || existing.userId !== userId) {
      throw new AppError('File not found', 404);
    }

    if (input.deliveryMode === 'INLINE_IMAGE' && !IMAGE_MIME_TYPES.has(existing.mimeType)) {
      throw new AppError('Only JPG, PNG, or WebP files can be used as inline images', 400);
    }

    if (input.deliveryMode === 'ATTACHMENT' && existing.deliveryMode !== 'ATTACHMENT') {
      const scopeWhere = existing.campaignId
        ? { campaignId: existing.campaignId }
        : existing.templateId
          ? { templateId: existing.templateId }
          : null;
      if (scopeWhere) {
        const siblings = await prisma.storedFile.findMany({
          where: { userId, deliveryMode: 'ATTACHMENT', ...scopeWhere },
          select: { size: true },
        });
        const totalBytes = siblings.reduce((sum, f) => sum + f.size, 0) + existing.size;
        if (totalBytes > MAX_TOTAL_EMAIL_ATTACHMENT_BYTES) {
          throw new AppError(
            'Total email attachments exceed 20 MB. Keep this file as a download link instead.',
            400
          );
        }
      }
    }

    const nextAccessType = input.accessType ?? existing.accessType;
    let nextExpiresAt = existing.expiresAt;
    if (input.accessType === 'PUBLIC') {
      nextExpiresAt = null;
    } else if (input.accessType === 'EXPIRING' || input.expiresInDays !== undefined) {
      const days = input.expiresInDays ?? 7;
      nextExpiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    }

    return prisma.storedFile.update({
      where: { id },
      data: {
        ...(input.deliveryMode ? { deliveryMode: input.deliveryMode } : {}),
        accessType: nextAccessType,
        expiresAt: nextExpiresAt,
      },
      select: FILE_METADATA_SELECT,
    });
  }

  /**
   * Replace an existing file's binary content & metadata in-place
   */
  async replaceFile(
    id: string,
    userId: string,
    file: Express.Multer.File
  ): Promise<StoredFileMetadata> {
    const existing = await prisma.storedFile.findUnique({
      where: { id },
      select: FILE_METADATA_SELECT,
    });
    if (!existing || existing.userId !== userId) {
      throw new AppError('File not found', 404);
    }

    if (existing.deliveryMode === 'INLINE_IMAGE' && !IMAGE_MIME_TYPES.has(file.mimetype)) {
      throw new AppError('Inline image must be JPG, PNG, or WebP', 400);
    }

    const safeName = sanitizeFilename(file.originalname);
    return prisma.storedFile.update({
      where: { id },
      data: {
        originalName: safeName,
        safeName,
        mimeType: file.mimetype,
        size: file.size,
        content: new Uint8Array(file.buffer),
      },
      select: FILE_METADATA_SELECT,
    });
  }

  /**
   * Delete a file owned by user
   */
  async deleteFile(id: string, userId: string): Promise<void> {
    const existing = await prisma.storedFile.findUnique({
      where: { id },
      select: { id: true, userId: true },
    });
    if (!existing || existing.userId !== userId) {
      throw new AppError('File not found', 404);
    }
    await prisma.storedFile.delete({ where: { id } });
  }

  /**
   * Attach/associate uploaded file IDs with a template or campaign (with 20MB attachment check)
   */
  async linkFilesToTarget(
    userId: string,
    fileIds: string[],
    target: { templateId?: string; campaignId?: string }
  ): Promise<void> {
    const files = await prisma.storedFile.findMany({
      where: { id: { in: fileIds }, userId },
      select: { id: true, size: true, deliveryMode: true },
    });

    if (files.length !== fileIds.length) {
      throw new AppError('One or more selected files were not found', 404);
    }

    const attachmentBytes = files
      .filter((f) => f.deliveryMode === 'ATTACHMENT')
      .reduce((sum, f) => sum + f.size, 0);

    if (attachmentBytes > MAX_TOTAL_EMAIL_ATTACHMENT_BYTES) {
      throw new AppError(
        'Total email attachments exceed 20 MB. Switch larger files to "Add download link".',
        400
      );
    }

    if (target.templateId) {
      await prisma.storedFile.updateMany({
        where: { userId, templateId: target.templateId, id: { notIn: fileIds } },
        data: { templateId: null },
      });
      await prisma.storedFile.updateMany({
        where: { userId, id: { in: fileIds } },
        data: { templateId: target.templateId },
      });
    }

    if (target.campaignId) {
      await prisma.storedFile.updateMany({
        where: { userId, campaignId: target.campaignId, id: { notIn: fileIds } },
        data: { campaignId: null },
      });
      await prisma.storedFile.updateMany({
        where: { userId, id: { in: fileIds } },
        data: { campaignId: target.campaignId },
      });
    }
  }

  /**
   * Retrieve file bytes for recipient download or inline display
   */
  async getFileByToken(token: string) {
    const file = await prisma.storedFile.findUnique({
      where: { downloadToken: token },
    });

    if (!file || !file.content) {
      return { status: 'NOT_FOUND' as const };
    }

    if (file.accessType === 'EXPIRING' && file.expiresAt && new Date() > file.expiresAt) {
      return { status: 'EXPIRED' as const, file };
    }

    await prisma.storedFile.update({
      where: { id: file.id },
      data: { downloadCount: { increment: 1 } },
    });

    return { status: 'OK' as const, file };
  }
}

export const fileService = new FileService();
