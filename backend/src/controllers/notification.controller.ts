/**
 * Notification Controller — Request Handlers
 */

import { Response, NextFunction } from 'express';
import { notificationService } from '../services/notification.service';
import { AuthenticatedRequest } from '../types';
import { sendSuccess } from '../utils/helpers';

class NotificationController {
  /** GET /api/notifications */
  async list(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await notificationService.list(req.user!.userId);
      sendSuccess(res, result, 'Notifications retrieved');
    } catch (error) {
      next(error);
    }
  }

  /** PATCH /api/notifications/:id/read */
  async markAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await notificationService.markAsRead(req.params.id as string, req.user!.userId);
      sendSuccess(res, result, 'Notification marked as read');
    } catch (error) {
      next(error);
    }
  }

  /** PATCH /api/notifications/read-all */
  async markAllAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await notificationService.markAllAsRead(req.user!.userId);
      sendSuccess(res, result, 'All notifications marked as read');
    } catch (error) {
      next(error);
    }
  }
}

export const notificationController = new NotificationController();
