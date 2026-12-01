/**
 * File Controller — Upload, Management & Recipient Download Endpoints
 */

import { Request, Response, NextFunction } from 'express';
import { fileService, IMAGE_MIME_TYPES } from '../services/file.service';
import { AuthenticatedRequest } from '../types';
import { sendSuccess } from '../utils/helpers';
import { FileAccessType, FileDeliveryMode } from '@prisma/client';

class FileController {
  /** POST /api/files/upload */
  async upload(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const files = (req.files as Express.Multer.File[]) || [];
      const { templateId, campaignId, deliveryMode, accessType, expiresInDays } = req.body;

      const uploaded = await fileService.uploadFiles(req.user!.userId, files, {
        templateId: templateId || undefined,
        campaignId: campaignId || undefined,
        deliveryMode: (deliveryMode as FileDeliveryMode) || 'ATTACHMENT',
        accessType: (accessType as FileAccessType) || 'PUBLIC',
        expiresInDays: expiresInDays ? Number(expiresInDays) : undefined,
      });

      sendSuccess(res, uploaded, 'Files uploaded successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/files */
  async list(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const files = await fileService.listFiles(req.user!.userId, {
        templateId: req.query.templateId as string | undefined,
        campaignId: req.query.campaignId as string | undefined,
      });
      sendSuccess(res, files, 'Files retrieved');
    } catch (error) {
      next(error);
    }
  }

  /** PATCH /api/files/:id */
  async update(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await fileService.updateFile(req.params.id as string, req.user!.userId, req.body);
      sendSuccess(res, updated, 'File updated');
    } catch (error) {
      next(error);
    }
  }

  /** PUT /api/files/:id/replace */
  async replace(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const file = req.file;
      if (!file) {
        res.status(400).json({ success: false, message: 'Replacement file is required' });
        return;
      }
      const updated = await fileService.replaceFile(req.params.id as string, req.user!.userId, file);
      sendSuccess(res, updated, 'File replaced successfully');
    } catch (error) {
      next(error);
    }
  }

  /** DELETE /api/files/:id */
  async remove(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      await fileService.deleteFile(req.params.id as string, req.user!.userId);
      sendSuccess(res, null, 'File deleted');
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/files/download/:token (public recipient download) */
  async download(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await fileService.getFileByToken(req.params.token as string);

      if (result.status === 'NOT_FOUND') {
        if (req.accepts('html')) {
          res.status(404).send(`
            <!DOCTYPE html>
            <html><head><title>File Not Found — MailStorm</title></head>
            <body style="font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#0f172a;color:#f8fafc;margin:0;padding:20px;">
              <div style="max-width:420px;text-align:center;background:#1e293b;padding:32px;border-radius:16px;border:1px solid #334155;">
                <h1 style="margin:0 0 12px;font-size:20px;">File Not Available</h1>
                <p style="margin:0;color:#94a3b8;font-size:14px;">This download link is invalid or the file has been removed.</p>
              </div>
            </body></html>
          `);
          return;
        }
        res.status(404).json({ success: false, message: 'Download link not found or file removed.' });
        return;
      }

      if (result.status === 'EXPIRED') {
        if (req.accepts('html')) {
          res.status(410).send(`
            <!DOCTYPE html>
            <html><head><title>Link Expired — MailStorm</title></head>
            <body style="font-family:system-ui,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;background:#0f172a;color:#f8fafc;margin:0;padding:20px;">
              <div style="max-width:420px;text-align:center;background:#1e293b;padding:32px;border-radius:16px;border:1px solid #334155;">
                <h1 style="margin:0 0 12px;font-size:20px;color:#f87171;">Download Link Expired</h1>
                <p style="margin:0;color:#94a3b8;font-size:14px;">This private file link has expired. Please contact the sender for a new link.</p>
              </div>
            </body></html>
          `);
          return;
        }
        res.status(410).json({ success: false, message: 'This download link has expired.' });
        return;
      }

      const { file } = result;
      const safeName = file.safeName.replace(/"/g, '_');

      res.setHeader('Content-Type', file.mimeType || 'application/octet-stream');
      res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Security-Policy', "default-src 'none'");
      res.setHeader('Cache-Control', file.accessType === 'EXPIRING' ? 'private, no-store' : 'public, max-age=3600');
      res.send(Buffer.from(file.content!));
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/files/inline/:token (public inline image for email body) */
  async inlineImage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await fileService.getFileByToken(req.params.token as string);
      if (result.status !== 'OK' || !IMAGE_MIME_TYPES.has(result.file.mimeType)) {
        res.status(404).end();
        return;
      }

      const { file } = result;
      res.setHeader('Content-Type', file.mimeType);
      res.setHeader('Content-Disposition', `inline; filename="${file.safeName.replace(/"/g, '_')}"`);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(Buffer.from(file.content!));
    } catch (error) {
      next(error);
    }
  }
}

export const fileController = new FileController();
