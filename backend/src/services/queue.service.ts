/**
 * Queue Service — Campaign Email Queue & Atomic State Machine
 * Safe against pause/completion races, duplicate sends, and Vercel serverless execution
 */

import { emailService, EmailAttachmentInput } from './email.service';
import { notificationService } from './notification.service';
import { getPublicBaseUrl, MAX_TOTAL_EMAIL_ATTACHMENT_BYTES } from './file.service';
import { campaignRepository } from '../repositories/campaign.repository';
import { delay, AppError } from '../utils/helpers';
import logger from '../utils/logger';
import prisma from '../config/database';
import { Campaign, SmtpAccount, Template, StoredFile } from '@prisma/client';

interface QueuedCampaign {
  campaignId: string;
  isPaused: boolean;
  isCancelled: boolean;
}

class QueueService {
  private activeCampaigns: Map<string, QueuedCampaign> = new Map();

  /**
   * Start or resume a campaign atomically
   */
  async startCampaign(campaignId: string) {
    const stats = await campaignRepository.updateCampaignStats(campaignId);
    if (stats.isFinished) {
      throw new AppError('Campaign has already finished all recipients', 400);
    }

    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
      include: {
        smtpAccount: true,
        template: { include: { storedFiles: true } },
        attachments: true,
        storedFiles: true,
      },
    });

    if (!campaign) {
      throw new AppError('Campaign not found', 404);
    }

    if (!['DRAFT', 'SCHEDULED', 'PAUSED'].includes(campaign.status)) {
      if (campaign.status === 'RUNNING') {
        return { ...stats, status: 'RUNNING' };
      }
      throw new AppError(`Campaign cannot be started from status: ${campaign.status}`, 400);
    }

    // Atomic transition to RUNNING
    const updated = await prisma.campaign.updateMany({
      where: {
        id: campaignId,
        status: { in: ['DRAFT', 'SCHEDULED', 'PAUSED'] },
      },
      data: {
        status: 'RUNNING',
        startedAt: campaign.startedAt || new Date(),
      },
    });

    if (updated.count === 0) {
      return campaignRepository.updateCampaignStats(campaignId);
    }

    this.activeCampaigns.set(campaignId, {
      campaignId,
      isPaused: false,
      isCancelled: false,
    });

    // On long-running Node servers, process in background; on Vercel serverless, frontend ticks drive batches
    if (!process.env.VERCEL) {
      this.processCampaign(campaign as any).catch((error) => {
        logger.error(`Campaign processing error: ${campaignId}`, { error: error.message });
      });
    }

    return { ...stats, status: 'RUNNING' };
  }

  /**
   * Pause a running campaign (never overrides an already completed campaign)
   */
  async pauseCampaign(campaignId: string) {
    const stats = await campaignRepository.updateCampaignStats(campaignId);
    if (stats.isFinished) {
      return {
        ...stats,
        message: 'Campaign already completed all recipients',
      };
    }

    const queued = this.activeCampaigns.get(campaignId);
    if (queued) {
      queued.isPaused = true;
    }

    await prisma.campaign.updateMany({
      where: { id: campaignId, status: 'RUNNING' },
      data: { status: 'PAUSED' },
    });

    const finalStats = await campaignRepository.updateCampaignStats(campaignId);
    logger.info(`Campaign paused: ${campaignId}`, { status: finalStats.status });
    return {
      ...finalStats,
      message: finalStats.isFinished ? 'Campaign already completed' : 'Campaign paused',
    };
  }

  /**
   * Resume a paused campaign only if recipients remain
   */
  async resumeCampaign(campaignId: string) {
    const stats = await campaignRepository.updateCampaignStats(campaignId);
    if (stats.isFinished) {
      throw new AppError('Campaign is already completed; no remaining recipients to resume', 400);
    }

    const queued = this.activeCampaigns.get(campaignId);
    if (queued) {
      queued.isPaused = false;
      queued.isCancelled = false;
    }

    return this.startCampaign(campaignId);
  }

  /**
   * Cancel a campaign
   */
  async cancelCampaign(campaignId: string) {
    const queued = this.activeCampaigns.get(campaignId);
    if (queued) {
      queued.isCancelled = true;
    }
    await prisma.campaign.updateMany({
      where: { id: campaignId, status: { in: ['RUNNING', 'PAUSED', 'SCHEDULED'] } },
      data: { status: 'CANCELLED' },
    });
    this.activeCampaigns.delete(campaignId);
    logger.info(`Campaign cancelled: ${campaignId}`);
    return campaignRepository.updateCampaignStats(campaignId);
  }

  /**
   * Retry failed emails for a campaign
   */
  async retryFailed(campaignId: string) {
    const resetResult = await prisma.campaignRecipient.updateMany({
      where: {
        campaignId,
        status: 'FAILED',
        retryCount: { lt: 3 },
      },
      data: { status: 'PENDING', error: null },
    });

    if (resetResult.count === 0) {
      throw new AppError('No retryable failed recipients found (max 3 attempts reached)', 400);
    }

    // Move campaign back to PAUSED so startCampaign can transition it to RUNNING
    await prisma.campaign.updateMany({
      where: { id: campaignId, status: { in: ['COMPLETED', 'FAILED'] } },
      data: { status: 'PAUSED', completedAt: null },
    });

    return this.startCampaign(campaignId);
  }

  /**
   * Process a single bounded batch inside an HTTP request (ideal for Vercel serverless & fast feedback)
   */
  async processTick(campaignId: string, maxItems = 10) {
    const initialStats = await campaignRepository.updateCampaignStats(campaignId);
    if (initialStats.status !== 'RUNNING' || initialStats.isFinished) {
      return {
        campaignId,
        status: initialStats.status,
        total: initialStats.total,
        sent: initialStats.sent,
        failed: initialStats.failed,
        pending: initialStats.pending,
        sending: initialStats.sending,
        percentage: initialStats.total > 0
          ? Math.round(((initialStats.sent + initialStats.failed) / initialStats.total) * 100)
          : 0,
      };
    }

    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
      include: {
        smtpAccount: true,
        template: { include: { storedFiles: true } },
        attachments: true,
        storedFiles: true,
      },
    });

    if (!campaign || campaign.status !== 'RUNNING') {
      return this.getProgress(campaignId);
    }

    const batchLimit = Math.min(campaign.batchSize || 50, maxItems);
    const claimed = await campaignRepository.claimRecipientsBatch(campaignId, batchLimit);

    if (claimed.length === 0) {
      const reconciled = await campaignRepository.updateCampaignStats(campaignId);
      if (reconciled.isFinished) {
        await this.notifyCompletion(campaign, reconciled.sent, reconciled.failed);
      }
      return this.getProgress(campaignId);
    }

    const prepared = this.prepareMessageAssets(campaign as any);
    const CONCURRENCY = 5;

    for (let i = 0; i < claimed.length; i += CONCURRENCY) {
      const chunk = claimed.slice(i, i + CONCURRENCY);
      await Promise.all(
        chunk.map(async (recipient) => {
          const result = await emailService.sendPersonalizedEmail(
            campaign.smtpAccount,
            campaign.template,
            recipient.contact,
            campaign.subject,
            prepared.attachments.length > 0 ? prepared.attachments : undefined,
            prepared.extraHtmlSuffix || undefined,
            prepared.extraTextSuffix || undefined
          );

          if (result.success) {
            await campaignRepository.updateRecipientStatus(recipient.id, 'SENT');
          } else {
            await campaignRepository.updateRecipientStatus(recipient.id, 'FAILED', result.error);
          }
        })
      );
    }

    const afterStats = await campaignRepository.updateCampaignStats(campaignId);
    if (afterStats.isFinished) {
      this.activeCampaigns.delete(campaignId);
      await this.notifyCompletion(campaign, afterStats.sent, afterStats.failed);
    }

    return {
      campaignId,
      status: afterStats.status,
      total: afterStats.total,
      sent: afterStats.sent,
      failed: afterStats.failed,
      pending: afterStats.pending,
      sending: afterStats.sending,
      percentage: afterStats.total > 0
        ? Math.round(((afterStats.sent + afterStats.failed) / afterStats.total) * 100)
        : 0,
      isActive: afterStats.status === 'RUNNING',
    };
  }

  /**
   * Get authoritative campaign progress from persisted recipient results
   */
  async getProgress(campaignId: string) {
    const stats = await campaignRepository.updateCampaignStats(campaignId);
    const total = stats.total;
    const processed = stats.sent + stats.failed;

    return {
      campaignId,
      status: stats.status,
      total,
      sent: stats.sent,
      failed: stats.failed,
      pending: stats.pending,
      sending: stats.sending,
      percentage: total > 0 ? Math.round((processed / total) * 100) : 0,
      isActive: stats.status === 'RUNNING',
    };
  }

  private prepareMessageAssets(campaign: Campaign & {
    template: Template & { storedFiles?: StoredFile[] };
    attachments: Array<{ filename: string; originalName: string; path: string }>;
    storedFiles?: StoredFile[];
  }) {
    const fileMap = new Map<string, StoredFile>();
    for (const f of campaign.template?.storedFiles || []) fileMap.set(f.id, f);
    for (const f of campaign.storedFiles || []) fileMap.set(f.id, f);
    const allStoredFiles = Array.from(fileMap.values());

    const attachments: EmailAttachmentInput[] = campaign.attachments.map((a) => ({
      filename: a.originalName,
      path: a.path,
    }));

    let totalMimeBytes = 0;
    const downloadLinkFiles: StoredFile[] = [];
    const inlineImageFiles: StoredFile[] = [];

    for (const file of allStoredFiles) {
      if (file.deliveryMode === 'ATTACHMENT') {
        if (!file.content) {
          throw new Error(`Attachment "${file.originalName}" has no stored content`);
        }
        totalMimeBytes += file.size;
        if (totalMimeBytes > MAX_TOTAL_EMAIL_ATTACHMENT_BYTES) {
          throw new Error('Total email MIME attachments exceed 20 MB provider limit');
        }
        attachments.push({
          filename: file.originalName,
          content: Buffer.from(file.content),
          contentType: file.mimeType,
        });
      } else if (file.deliveryMode === 'INLINE_IMAGE') {
        if (!file.content) {
          throw new Error(`Inline image "${file.originalName}" has no stored content`);
        }
        inlineImageFiles.push(file);
        attachments.push({
          filename: file.originalName,
          content: Buffer.from(file.content),
          contentType: file.mimeType,
          cid: file.id,
        });
      } else if (file.deliveryMode === 'DOWNLOAD_LINK') {
        downloadLinkFiles.push(file);
      }
    }

    const baseUrl = getPublicBaseUrl();
    let extraHtmlSuffix = '';
    let extraTextSuffix = '';

    const unembeddedInlineImages = inlineImageFiles.filter(
      (img) => !(campaign.template.htmlContent || '').includes(`cid:${img.id}`)
    );
    if (unembeddedInlineImages.length > 0) {
      extraHtmlSuffix += `
        <div style="margin-top:20px;">
          ${unembeddedInlineImages
            .map(
              (img) =>
                `<div style="margin-bottom:12px;"><img src="cid:${img.id}" alt="${img.originalName}" style="max-width:100%;height:auto;border-radius:8px;" /></div>`
            )
            .join('')}
        </div>`;
    }

    if (downloadLinkFiles.length > 0) {
      const linksListHtml = downloadLinkFiles
        .map((f) => {
          const url = new URL(`/api/files/download/${f.downloadToken}`, baseUrl).toString();
          const sizeLabel = f.size >= 1024 * 1024 ? `${(f.size / (1024 * 1024)).toFixed(2)} MB` : `${Math.max(1, Math.round(f.size / 1024))} KB`;
          const expiryNote =
            f.accessType === 'EXPIRING' && f.expiresAt
              ? ` <span style="color:#64748b;font-size:12px;">(Expires ${new Date(f.expiresAt).toLocaleDateString()})</span>`
              : '';
          return `<li style="margin-bottom:8px;"><a href="${url}" style="color:#4f46e5;font-weight:600;text-decoration:underline;">${f.originalName}</a> <span style="color:#64748b;font-size:12px;">(${sizeLabel})</span>${expiryNote}</li>`;
        })
        .join('');

      extraHtmlSuffix += `
        <div style="margin-top:24px;padding:16px;border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc;font-family:system-ui,sans-serif;">
          <p style="margin:0 0 10px;font-size:14px;font-weight:600;color:#0f172a;">Downloadable Files</p>
          <ul style="margin:0;padding-left:18px;font-size:14px;color:#334155;">${linksListHtml}</ul>
        </div>`;

      const linksListText = downloadLinkFiles
        .map((f) => `- ${f.originalName}: ${new URL(`/api/files/download/${f.downloadToken}`, baseUrl).toString()}`)
        .join('\n');
      extraTextSuffix += `\n\nDownloadable Files:\n${linksListText}`;
    }

    return { attachments, extraHtmlSuffix, extraTextSuffix };
  }

  private async notifyCompletion(campaign: { id: string; userId: string; name: string }, sentCount: number, failedCount: number) {
    const hasOnlyFailures = failedCount > 0 && sentCount === 0;
    await notificationService.create({
      userId: campaign.userId,
      title: hasOnlyFailures ? 'Campaign Send Failed' : 'Campaign Completed',
      message: hasOnlyFailures
        ? `Campaign "${campaign.name}" finished with ${failedCount} failed email(s) and 0 sent.`
        : `Campaign "${campaign.name}" completed (${sentCount} sent${failedCount > 0 ? `, ${failedCount} failed` : ''}).`,
      type: hasOnlyFailures ? 'ERROR' : 'SUCCESS',
      link: `/campaigns/${campaign.id}`,
    });
  }

  /**
   * Background loop for long-running Node servers (non-serverless)
   */
  private async processCampaign(campaign: Campaign & {
    smtpAccount: SmtpAccount;
    template: Template & { storedFiles?: StoredFile[] };
    attachments: Array<{ filename: string; originalName: string; path: string }>;
    storedFiles?: StoredFile[];
  }): Promise<void> {
    const batchSize = campaign.batchSize || 50;
    const delayMs = campaign.delayMs || 1000;

    logger.info(`Processing campaign: ${campaign.name} (batch: ${batchSize}, delay: ${delayMs}ms)`);

    try {
      const prepared = this.prepareMessageAssets(campaign);

      while (true) {
        const current = await prisma.campaign.findUnique({
          where: { id: campaign.id },
          select: { status: true },
        });
        const queued = this.activeCampaigns.get(campaign.id);

        if (!current || current.status === 'CANCELLED' || queued?.isCancelled) {
          logger.info(`Campaign cancelled: ${campaign.id}`);
          break;
        }

        if (current.status === 'PAUSED' || queued?.isPaused) {
          // Ensure if all recipients already finished, it transitions to COMPLETED instead of staying PAUSED
          const reconciled = await campaignRepository.updateCampaignStats(campaign.id);
          if (reconciled.isFinished) {
            this.activeCampaigns.delete(campaign.id);
            await this.notifyCompletion(campaign, reconciled.sent, reconciled.failed);
          }
          break;
        }

        const claimed = await campaignRepository.claimRecipientsBatch(campaign.id, batchSize);
        if (claimed.length === 0) {
          const reconciled = await campaignRepository.updateCampaignStats(campaign.id);
          this.activeCampaigns.delete(campaign.id);
          if (reconciled.isFinished) {
            await this.notifyCompletion(campaign, reconciled.sent, reconciled.failed);
          }
          break;
        }

        const CONCURRENCY = 5;
        for (let i = 0; i < claimed.length; i += CONCURRENCY) {
          const chunk = claimed.slice(i, i + CONCURRENCY);
          await Promise.all(
            chunk.map(async (recipient) => {
              const result = await emailService.sendPersonalizedEmail(
                campaign.smtpAccount,
                campaign.template,
                recipient.contact,
                campaign.subject,
                prepared.attachments.length > 0 ? prepared.attachments : undefined,
                prepared.extraHtmlSuffix || undefined,
                prepared.extraTextSuffix || undefined
              );

              if (result.success) {
                await campaignRepository.updateRecipientStatus(recipient.id, 'SENT');
              } else {
                await campaignRepository.updateRecipientStatus(recipient.id, 'FAILED', result.error);
              }
            })
          );

          await campaignRepository.updateCampaignStats(campaign.id);
        }

        await delay(delayMs);
      }
    } catch (error: any) {
      logger.error(`Campaign processing failed: ${campaign.id}`, { error: error.message });
      await prisma.campaign.update({
        where: { id: campaign.id },
        data: { status: 'FAILED' },
      });
      await campaignRepository.updateCampaignStats(campaign.id);
      this.activeCampaigns.delete(campaign.id);

      await notificationService.create({
        userId: campaign.userId,
        title: 'Campaign Failed',
        message: `Campaign "${campaign.name}" failed: ${error.message}`,
        type: 'ERROR',
        link: `/campaigns/${campaign.id}`,
      });
    }
  }
}

export const queueService = new QueueService();
