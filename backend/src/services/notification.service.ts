/**
 * Notification Service — Business Logic
 * Manages real user notifications for campaign and SMTP events
 */

import prisma from '../config/database';
import logger from '../utils/logger';
import { AppError } from '../utils/helpers';
import { Notification, NotificationType } from '@prisma/client';

class NotificationService {
  /**
   * Create a notification safely (never throws to caller)
   */
  async create(input: {
    userId: string;
    title: string;
    message: string;
    type?: NotificationType;
    link?: string;
  }): Promise<void> {
    try {
      await prisma.notification.create({
        data: {
          userId: input.userId,
          title: input.title,
          message: input.message,
          type: input.type || 'INFO',
          link: input.link,
        },
      });
    } catch (error) {
      logger.error('Failed to create notification', { error, title: input.title });
    }
  }

  /**
   * Get recent notifications and unread count for a user
   */
  async list(userId: string, limit = 30): Promise<{ notifications: Notification[]; unreadCount: number }> {
    const [notifications, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: limit,
      }),
      prisma.notification.count({
        where: { userId, isRead: false },
      }),
    ]);

    return { notifications, unreadCount };
  }

  /**
   * Mark a single notification as read
   */
  async markAsRead(id: string, userId: string): Promise<{ notification: Notification; unreadCount: number }> {
    const existing = await prisma.notification.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      throw new AppError('Notification not found', 404);
    }

    const notification = existing.isRead
      ? existing
      : await prisma.notification.update({
          where: { id },
          data: { isRead: true },
        });

    const unreadCount = await prisma.notification.count({
      where: { userId, isRead: false },
    });

    return { notification, unreadCount };
  }

  /**
   * Mark all notifications as read for a user
   */
  async markAllAsRead(userId: string): Promise<{ unreadCount: number }> {
    await prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });

    return { unreadCount: 0 };
  }
}

export const notificationService = new NotificationService();
