/**
 * Campaign Service — Business Logic
 * Manages campaign lifecycle: create, start, pause, resume, cancel
 */

import { campaignRepository } from '../repositories/campaign.repository';
import { contactRepository } from '../repositories/contact.repository';
import { smtpRepository } from '../repositories/smtp.repository';
import { templateRepository } from '../repositories/template.repository';
import { queueService } from './queue.service';
import { notificationService } from './notification.service';
import { fileService } from './file.service';
import { AppError } from '../utils/helpers';
import { parsePagination, createPaginationMeta, parseSort } from '../utils/pagination';
import { CampaignInput, PaginatedResponse } from '../types';
import { Campaign, Prisma } from '@prisma/client';
import prisma from '../config/database';
import logger from '../utils/logger';

class CampaignService {
  /**
   * Create a new campaign
   */
  async create(userId: string, input: CampaignInput): Promise<Campaign> {
    const contactsPromise =
      input.contactIds && input.contactIds.length > 0
        ? contactRepository.findByIds(input.contactIds, userId)
        : input.contactGroup
          ? contactRepository.findByGroup(userId, input.contactGroup)
          : Promise.resolve(null);

    const [smtp, template, contacts] = await Promise.all([
      smtpRepository.findById(input.smtpAccountId),
      templateRepository.findById(input.templateId),
      contactsPromise,
    ]);

    if (!smtp || smtp.userId !== userId) {
      throw new AppError('SMTP account not found', 404);
    }
    if (!template || template.userId !== userId) {
      throw new AppError('Template not found', 404);
    }
    if (!contacts) {
      throw new AppError('Either contactGroup or contactIds must be provided', 400);
    }
    if (contacts.length === 0) {
      throw new AppError('No active contacts found for this campaign', 400);
    }

    // Determine status based on scheduling
    const status = input.scheduledAt ? 'SCHEDULED' : 'DRAFT';

    // Create campaign
    const campaign = await campaignRepository.create({
      name: input.name,
      subject: input.subject,
      status,
      scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
      totalRecipients: contacts.length,
      batchSize: input.batchSize || 50,
      delayMs: input.delayMs || 1000,
      retryAttempts: input.retryAttempts || 3,
      contactGroup: input.contactGroup,
      user: { connect: { id: userId } },
      smtpAccount: { connect: { id: input.smtpAccountId } },
      template: { connect: { id: input.templateId } },
    });

    // Create recipient records
    const recipientData = contacts.map((contact) => ({
      campaignId: campaign.id,
      contactId: contact.id,
    }));

    await campaignRepository.addRecipients(recipientData);

    if (input.fileIds && input.fileIds.length > 0) {
      await fileService.linkFilesToTarget(userId, input.fileIds, { campaignId: campaign.id });
    }

    void this.logActivity(userId, 'CREATE', campaign.id);
    if (status === 'SCHEDULED' && campaign.scheduledAt) {
      void notificationService.create({
        userId,
        title: 'Campaign Scheduled',
        message: `Campaign "${campaign.name}" scheduled for ${campaign.scheduledAt.toISOString()} (${contacts.length} recipients).`,
        type: 'INFO',
        link: `/campaigns/${campaign.id}`,
      });
    }
    logger.info(`Campaign created: ${campaign.name} with ${contacts.length} recipients`);

    return (await campaignRepository.findById(campaign.id)) || campaign;
  }

  /**
   * Update a DRAFT or SCHEDULED campaign (including linked files)
   */
  async update(id: string, userId: string, input: Partial<CampaignInput>): Promise<Campaign> {
    const existing = await campaignRepository.findById(id);
    if (!existing || existing.userId !== userId) {
      throw new AppError('Campaign not found', 404);
    }
    if (!['DRAFT', 'SCHEDULED'].includes(existing.status)) {
      throw new AppError('Only draft or scheduled campaigns can be edited', 400);
    }

    const { fileIds, contactIds, scheduledAt, ...rest } = input;
    const updateData: Prisma.CampaignUpdateInput = { ...rest };
    if (scheduledAt !== undefined) {
      updateData.scheduledAt = scheduledAt ? new Date(scheduledAt) : null;
      updateData.status = scheduledAt ? 'SCHEDULED' : 'DRAFT';
    }

    await campaignRepository.update(id, updateData);

    if (fileIds) {
      await fileService.linkFilesToTarget(userId, fileIds, { campaignId: id });
    }

    await this.logActivity(userId, 'UPDATE', id);
    return (await campaignRepository.findById(id))!;
  }

  /**
   * Get all campaigns with pagination
   */
  async getAll(userId: string, query: any): Promise<PaginatedResponse<Campaign>> {
    const { page, limit, skip } = parsePagination(query);
    const { field, order } = parseSort(query.sortBy, query.sortOrder, [
      'name', 'status', 'totalRecipients', 'sent', 'createdAt', 'scheduledAt',
    ]);

    const where: Prisma.CampaignWhereInput = { userId };
    if (query.search) {
      where.OR = [{ name: { contains: query.search } }, { subject: { contains: query.search } }];
    }
    if (query.status) where.status = query.status;

    const { campaigns, total } = await campaignRepository.findAll({
      skip,
      take: limit,
      where,
      orderBy: { [field]: order },
    });

    return {
      data: campaigns,
      pagination: createPaginationMeta(total, page, limit),
    };
  }

  /**
   * Get a single campaign with details
   */
  async getById(id: string, userId: string): Promise<Campaign> {
    const campaign = await campaignRepository.findById(id);
    if (!campaign || campaign.userId !== userId) {
      throw new AppError('Campaign not found', 404);
    }
    return campaign;
  }

  /**
   * Start a campaign immediately
   */
  async start(id: string, userId: string) {
    const campaign = await campaignRepository.findById(id);
    if (!campaign || campaign.userId !== userId) {
      throw new AppError('Campaign not found', 404);
    }

    if (!['DRAFT', 'SCHEDULED', 'PAUSED'].includes(campaign.status)) {
      throw new AppError(`Campaign cannot be started from status: ${campaign.status}`, 400);
    }

    const result = await queueService.startCampaign(id);
    void this.logActivity(userId, 'SEND', id);
    return result;
  }

  /**
   * Process one batch tick for a running campaign
   */
  async tick(id: string, userId: string) {
    const campaign = await campaignRepository.findById(id);
    if (!campaign || campaign.userId !== userId) {
      throw new AppError('Campaign not found', 404);
    }
    return queueService.processTick(id);
  }

  /**
   * Pause a running campaign
   */
  async pause(id: string, userId: string) {
    const campaign = await campaignRepository.findById(id);
    if (!campaign || campaign.userId !== userId) {
      throw new AppError('Campaign not found', 404);
    }

    if (campaign.status !== 'RUNNING') {
      const reconciled = await queueService.getProgress(id);
      return {
        ...reconciled,
        message: reconciled.status === 'COMPLETED' ? 'Campaign already completed' : `Campaign is ${reconciled.status}`,
      };
    }

    const result = await queueService.pauseCampaign(id);
    void this.logActivity(userId, 'PAUSE', id);
    return result;
  }

  /**
   * Resume a paused campaign
   */
  async resume(id: string, userId: string) {
    const campaign = await campaignRepository.findById(id);
    if (!campaign || campaign.userId !== userId) {
      throw new AppError('Campaign not found', 404);
    }

    if (campaign.status !== 'PAUSED') {
      throw new AppError('Only paused campaigns can be resumed', 400);
    }

    const result = await queueService.resumeCampaign(id);
    void this.logActivity(userId, 'RESUME', id);
    return result;
  }

  /**
   * Cancel a campaign
   */
  async cancel(id: string, userId: string) {
    const campaign = await campaignRepository.findById(id);
    if (!campaign || campaign.userId !== userId) {
      throw new AppError('Campaign not found', 404);
    }

    if (!['RUNNING', 'PAUSED', 'SCHEDULED'].includes(campaign.status)) {
      throw new AppError('Campaign cannot be cancelled in its current status', 400);
    }

    const result = await queueService.cancelCampaign(id);
    void this.logActivity(userId, 'CANCEL', id);
    return result;
  }

  /**
   * Retry failed emails
   */
  async retryFailed(id: string, userId: string) {
    const campaign = await campaignRepository.findById(id);
    if (!campaign || campaign.userId !== userId) {
      throw new AppError('Campaign not found', 404);
    }

    const result = await queueService.retryFailed(id);
    void this.logActivity(userId, 'SEND', id);
    return result;
  }

  /**
   * Get campaign progress
   */
  async getProgress(id: string, userId: string) {
    const campaign = await campaignRepository.findById(id);
    if (!campaign || campaign.userId !== userId) {
      throw new AppError('Campaign not found', 404);
    }

    return queueService.getProgress(id);
  }

  /**
   * Get campaign recipients
   */
  async getRecipients(id: string, userId: string, query: any) {
    const campaign = await campaignRepository.findById(id);
    if (!campaign || campaign.userId !== userId) {
      throw new AppError('Campaign not found', 404);
    }

    const { page, limit, skip } = parsePagination(query);
    const { recipients, total } = await campaignRepository.getRecipients(id, {
      skip,
      take: limit,
      status: query.status,
    });

    return {
      data: recipients,
      pagination: createPaginationMeta(total, page, limit),
    };
  }

  /**
   * Delete a campaign (only if DRAFT or CANCELLED)
   */
  async delete(id: string, userId: string): Promise<void> {
    const campaign = await campaignRepository.findById(id);
    if (!campaign || campaign.userId !== userId) {
      throw new AppError('Campaign not found', 404);
    }

    if (!['DRAFT', 'CANCELLED', 'COMPLETED', 'FAILED'].includes(campaign.status)) {
      throw new AppError('Active campaigns cannot be deleted', 400);
    }

    await campaignRepository.delete(id);
    await this.logActivity(userId, 'DELETE', id);
  }

  /**
   * Duplicate a campaign
   */
  async duplicate(id: string, userId: string): Promise<Campaign> {
    const original = await campaignRepository.findById(id);
    if (!original || original.userId !== userId) {
      throw new AppError('Campaign not found', 404);
    }

    const campaign = await campaignRepository.create({
      name: `${original.name} (Copy)`,
      subject: original.subject,
      status: 'DRAFT',
      totalRecipients: 0,
      batchSize: original.batchSize,
      delayMs: original.delayMs,
      retryAttempts: original.retryAttempts,
      contactGroup: original.contactGroup,
      user: { connect: { id: userId } },
      smtpAccount: { connect: { id: original.smtpAccountId } },
      template: { connect: { id: original.templateId } },
    });

    return (await campaignRepository.findById(campaign.id)) || campaign;
  }

  /**
   * Preview rerun recipient breakdown & suggested name before creating rerun
   */
  async getRerunPreview(id: string, userId: string) {
    const original = await campaignRepository.findById(id);
    if (!original || original.userId !== userId) {
      throw new AppError('Campaign not found', 404);
    }

    const [stats, nextRerunInfo] = await Promise.all([
      prisma.campaignRecipient.groupBy({
        by: ['status'],
        where: { campaignId: id },
        _count: { status: true },
      }),
      this.getNextRerunMetadata(original, userId),
    ]);

    let sentCount = 0;
    let failedCount = 0;
    let pendingCount = 0;
    let totalRecipients = 0;

    stats.forEach((s) => {
      totalRecipients += s._count.status;
      if (s.status === 'SENT') sentCount += s._count.status;
      else if (s.status === 'FAILED' || s.status === 'BOUNCED') failedCount += s._count.status;
      else pendingCount += s._count.status;
    });

    return {
      sourceCampaignId: original.id,
      sourceCampaignName: original.name,
      suggestedName: nextRerunInfo.suggestedName,
      rerunNumber: nextRerunInfo.rerunNumber,
      totalRecipients,
      sentCount,
      failedCount,
      pendingCount,
      unsentAndFailedCount: failedCount + pendingCount,
    };
  }

  private async getNextRerunMetadata(original: { id: string; name: string; parentCampaignId: string | null }, userId: string) {
    const rootId = original.parentCampaignId || original.id;
    const baseName = original.name.replace(/(?:\s*\(Rerun(?:\s*#\d+)?\))+$/i, '').trim() || original.name;

    const existingReruns = await prisma.campaign.findMany({
      where: {
        userId,
        OR: [{ parentCampaignId: rootId }, { parentCampaignId: original.id }],
      },
      select: { rerunNumber: true },
    });

    const maxNum = existingReruns.reduce((max, r) => Math.max(max, r.rerunNumber || 0), 0);
    const rerunNumber = Math.max(maxNum + 1, existingReruns.length + 1);
    return {
      rootId,
      rerunNumber,
      suggestedName: `${baseName} (Rerun #${rerunNumber})`,
    };
  }

  /**
   * Create a rerun draft campaign with explicit recipient targeting (never auto-sends!)
   */
  async rerun(
    id: string,
    userId: string,
    options?: { targetMode?: 'UNSENT_AND_FAILED' | 'ALL' }
  ): Promise<Campaign> {
    const original = await campaignRepository.findById(id);
    if (!original || original.userId !== userId) {
      throw new AppError('Campaign not found', 404);
    }

    const { suggestedName, rerunNumber } = await this.getNextRerunMetadata(original, userId);

    const allRecipients = await prisma.campaignRecipient.findMany({
      where: { campaignId: id },
      select: { contactId: true, status: true },
    });

    const unsentAndFailed = allRecipients.filter((r) => r.status !== 'SENT');
    const targetMode =
      options?.targetMode || (unsentAndFailed.length > 0 ? 'UNSENT_AND_FAILED' : 'ALL');
    const selectedRecipients =
      targetMode === 'UNSENT_AND_FAILED' ? unsentAndFailed : allRecipients;

    if (selectedRecipients.length === 0) {
      throw new AppError(
        'All recipients in this campaign were already sent. Choose "Include all recipients" if you intentionally want to send again.',
        400
      );
    }

    // 1. Create the rerun as DRAFT (user must explicitly review and click Start)
    const campaign = await campaignRepository.create({
      name: suggestedName,
      subject: original.subject,
      status: 'DRAFT',
      totalRecipients: selectedRecipients.length,
      batchSize: original.batchSize,
      delayMs: original.delayMs,
      retryAttempts: original.retryAttempts,
      contactGroup: original.contactGroup,
      rerunNumber,
      parentCampaign: { connect: { id: original.id } },
      user: { connect: { id: userId } },
      smtpAccount: { connect: { id: original.smtpAccountId } },
      template: { connect: { id: original.templateId } },
    });

    // 2. Insert selected recipients
    await prisma.campaignRecipient.createMany({
      data: selectedRecipients.map((r) => ({
        campaignId: campaign.id,
        contactId: r.contactId,
        status: 'PENDING' as const,
      })),
    });

    // 3. Clone legacy attachments and persistent StoredFile records
    const [originalAttachments, originalStoredFiles] = await Promise.all([
      prisma.attachment.findMany({ where: { campaignId: id } }),
      prisma.storedFile.findMany({ where: { campaignId: id } }),
    ]);

    if (originalAttachments.length > 0) {
      await prisma.attachment.createMany({
        data: originalAttachments.map((a) => ({
          filename: a.filename,
          originalName: a.originalName,
          mimeType: a.mimeType,
          size: a.size,
          path: a.path,
          campaignId: campaign.id,
        })),
      });
    }

    if (originalStoredFiles.length > 0) {
      const crypto = await import('crypto');
      for (const f of originalStoredFiles) {
        await prisma.storedFile.create({
          data: {
            userId,
            campaignId: campaign.id,
            originalName: f.originalName,
            safeName: f.safeName,
            mimeType: f.mimeType,
            size: f.size,
            deliveryMode: f.deliveryMode,
            accessType: f.accessType,
            downloadToken: crypto.randomBytes(24).toString('hex'),
            expiresAt: f.expiresAt,
            content: f.content ? new Uint8Array(f.content) : null,
          },
        });
      }
    }

    void this.logActivity(userId, 'RERUN', campaign.id);
    return (await campaignRepository.findById(campaign.id)) || campaign;
  }

  private async logActivity(userId: string, action: string, entityId: string): Promise<void> {
    try {
      await prisma.activityLog.create({
        data: { userId, action, entity: 'Campaign', entityId },
      });
    } catch { /* silent */ }
  }
}

export const campaignService = new CampaignService();
