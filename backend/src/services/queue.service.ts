/**
 * Queue Service — Campaign Email Queue
 * In-memory queue with concurrency control and rate limiting
 */

import { emailService, EmailAttachmentInput } from './email.service';
import { notificationService } from './notification.service';
import { getPublicBaseUrl, MAX_TOTAL_EMAIL_ATTACHMENT_BYTES } from './file.service';
import { campaignRepository } from '../repositories/campaign.repository';
import { smtpRepository } from '../repositories/smtp.repository';
import { delay } from '../utils/helpers';
import logger from '../utils/logger';
import prisma from '../config/database';
import { Campaign, SmtpAccount, Template, Contact, CampaignRecipient, StoredFile } from '@prisma/client';

interface QueuedCampaign {
  campaignId: string;
  isPaused: boolean;
  isCancelled: boolean;
}

class QueueService {
  private activeCampaigns: Map<string, QueuedCampaign> = new Map();

  /**
   * Start processing a campaign
   */
  async startCampaign(campaignId: string): Promise<void> {
    // Get campaign with relations
    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
      include: {
        smtpAccount: true,
        template: {
          include: { storedFiles: true },
        },
        attachments: true,
        storedFiles: true,
      },
    });

    if (!campaign) {
      throw new Error('Campaign not found');
    }

    if (campaign.status !== 'DRAFT' && campaign.status !== 'SCHEDULED' && campaign.status !== 'PAUSED') {
      throw new Error(`Campaign cannot be started from status: ${campaign.status}`);
    }

    // Register campaign in queue
    this.activeCampaigns.set(campaignId, {
      campaignId,
      isPaused: false,
      isCancelled: false,
    });

    // Update campaign status
    await campaignRepository.update(campaignId, {
      status: 'RUNNING',
      startedAt: campaign.startedAt || new Date(),
    });

    // Process in background
    this.processCampaign(campaign as any).catch((error) => {
      logger.error(`Campaign processing error: ${campaignId}`, { error: error.message });
    });
  }

  /**
   * Pause a running campaign
   */
  async pauseCampaign(campaignId: string): Promise<void> {
    const queued = this.activeCampaigns.get(campaignId);
    if (queued) {
      queued.isPaused = true;
    }
    await campaignRepository.update(campaignId, { status: 'PAUSED' });
    logger.info(`Campaign paused: ${campaignId}`);
  }

  /**
   * Resume a paused campaign
   */
  async resumeCampaign(campaignId: string): Promise<void> {
    const queued = this.activeCampaigns.get(campaignId);
    if (queued) {
      queued.isPaused = false;
      queued.isCancelled = false;
    }
    await this.startCampaign(campaignId);
  }

  /**
   * Cancel a campaign
   */
  async cancelCampaign(campaignId: string): Promise<void> {
    const queued = this.activeCampaigns.get(campaignId);
    if (queued) {
      queued.isCancelled = true;
    }
    await campaignRepository.update(campaignId, { status: 'CANCELLED' });
    this.activeCampaigns.delete(campaignId);
    logger.info(`Campaign cancelled: ${campaignId}`);
  }

  /**
   * Retry failed emails for a campaign
   */
  async retryFailed(campaignId: string): Promise<void> {
    // Reset failed recipients to PENDING
    await prisma.campaignRecipient.updateMany({
      where: {
        campaignId,
        status: 'FAILED',
        retryCount: { lt: 3 },
      },
      data: { status: 'PENDING' },
    });

    // Restart campaign
    await this.startCampaign(campaignId);
  }

  /**
   * Get campaign progress
   */
  async getProgress(campaignId: string) {
    const campaign = await campaignRepository.findById(campaignId);
    if (!campaign) return null;

    return {
      campaignId: campaign.id,
      status: campaign.status,
      total: campaign.totalRecipients,
      sent: campaign.sent,
      failed: campaign.failed,
      percentage: campaign.totalRecipients > 0
        ? Math.round((campaign.sent / campaign.totalRecipients) * 100)
        : 0,
      isActive: this.activeCampaigns.has(campaignId),
    };
  }

  /**
   * Process campaign — send emails in batches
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

    // Combine campaign files + template files (deduplicated by id)
    const fileMap = new Map<string, StoredFile>();
    for (const f of campaign.template?.storedFiles || []) {
      fileMap.set(f.id, f);
    }
    for (const f of campaign.storedFiles || []) {
      fileMap.set(f.id, f);
    }
    const allStoredFiles = Array.from(fileMap.values());

    // Build MIME attachments (legacy disk attachments + persistent StoredFile attachments & inline images)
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

    // Build inline image HTML & download link HTML/Text suffixes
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
          const url = `${baseUrl}/api/files/download/${f.downloadToken}`;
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
        .map((f) => `- ${f.originalName}: ${baseUrl}/api/files/download/${f.downloadToken}`)
        .join('\n');
      extraTextSuffix += `\n\nDownloadable Files:\n${linksListText}`;
    }

    try {
      while (true) {
        const queued = this.activeCampaigns.get(campaign.id);

        // Check if cancelled
        if (!queued || queued.isCancelled) {
          logger.info(`Campaign cancelled: ${campaign.id}`);
          break;
        }

        // Check if paused
        if (queued.isPaused) {
          await delay(1000);
          continue;
        }

        // Get next batch of pending recipients
        const pendingRecipients = await campaignRepository.getPendingRecipients(
          campaign.id,
          batchSize
        ) as (CampaignRecipient & { contact: Contact })[];

        // If no more pending recipients, campaign is complete
        if (pendingRecipients.length === 0) {
          await campaignRepository.update(campaign.id, {
            status: 'COMPLETED',
            completedAt: new Date(),
          });
          await campaignRepository.updateCampaignStats(campaign.id);
          const latestCampaign = await campaignRepository.findById(campaign.id);
          this.activeCampaigns.delete(campaign.id);
          logger.info(`Campaign completed: ${campaign.name}`);

          const sentCount = latestCampaign?.sent ?? campaign.sent;
          const failedCount = latestCampaign?.failed ?? campaign.failed;
          const hasOnlyFailures = failedCount > 0 && sentCount === 0;

          // Create notification
          await notificationService.create({
            userId: campaign.userId,
            title: hasOnlyFailures ? 'Campaign Send Failed' : 'Campaign Completed',
            message: hasOnlyFailures
              ? `Campaign "${campaign.name}" finished with ${failedCount} failed email(s) and 0 sent.`
              : `Campaign "${campaign.name}" completed (${sentCount} sent${failedCount > 0 ? `, ${failedCount} failed` : ''}).`,
            type: hasOnlyFailures ? 'ERROR' : 'SUCCESS',
            link: `/campaigns/${campaign.id}`,
          });
          break;
        }

        // Process batch with limited concurrency (e.g., 5 at a time) to be faster
        const CONCURRENCY = 5;
        for (let i = 0; i < pendingRecipients.length; i += CONCURRENCY) {
          const chunk = pendingRecipients.slice(i, i + CONCURRENCY);
          const queued = this.activeCampaigns.get(campaign.id);
          if (!queued || queued.isCancelled || queued.isPaused) break;

          await Promise.all(chunk.map(async (recipient) => {
            // Mark as sending
            await campaignRepository.updateRecipientStatus(recipient.id, 'SENDING');

            // Send email
            const result = await emailService.sendPersonalizedEmail(
              campaign.smtpAccount,
              campaign.template,
              recipient.contact,
              campaign.subject,
              attachments.length > 0 ? attachments : undefined,
              extraHtmlSuffix || undefined,
              extraTextSuffix || undefined
            );

            if (result.success) {
              await campaignRepository.updateRecipientStatus(recipient.id, 'SENT');
            } else {
              await campaignRepository.updateRecipientStatus(
                recipient.id,
                'FAILED',
                result.error
              );
            }
          }));

          // Update campaign stats periodically
          await campaignRepository.updateCampaignStats(campaign.id);

          // Delay between chunks to avoid spam
          await delay(Math.max(100, delayMs / (batchSize / CONCURRENCY)));
        }

        // Delay between batches
        await delay(delayMs);
      }
    } catch (error: any) {
      logger.error(`Campaign processing failed: ${campaign.id}`, { error: error.message });
      await campaignRepository.update(campaign.id, { status: 'FAILED' });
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
