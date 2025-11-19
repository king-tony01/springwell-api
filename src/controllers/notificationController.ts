/// <reference path="../types/notification.d.ts" />

import { Request, Response } from "express";
import { NotificationModel } from "../models/Notification";
import notificationService, {
  NotificationData,
} from "../services/notificationService";
import { UserModel } from "../models/User";

export class NotificationController {
  static async createNotification(req: Request, res: Response): Promise<void> {
    try {
      const notificationData: CreateNotificationDTO = req.body;

      const notification = await NotificationModel.create(notificationData);

      res.status(201).json({
        status: "success",
        message: "Notification created successfully",
        data: notification,
      });
    } catch (error) {
      console.error("Create notification error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getNotificationById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const notification = await NotificationModel.findById(Number(id));
      if (!notification) {
        res.status(404).json({
          status: "error",
          message: "Notification not found",
        });
        return;
      }

      res.status(200).json({
        status: "success",
        data: notification,
      });
    } catch (error) {
      console.error("Get notification error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getUserNotifications(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { user_id } = req.params;
      const { limit = "50", offset = "0" } = req.query;

      const notifications = await NotificationModel.findByUserId(
        Number(user_id),
        Number(limit),
        Number(offset)
      );

      res.status(200).json({
        status: "success",
        data: notifications,
      });
    } catch (error) {
      console.error("Get user notifications error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getUnreadNotifications(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { user_id } = req.params;
      const { limit = "20" } = req.query;

      const notifications = await NotificationModel.getUnreadNotifications(
        Number(user_id),
        Number(limit)
      );

      res.status(200).json({
        status: "success",
        data: notifications,
      });
    } catch (error) {
      console.error("Get unread notifications error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getUnreadCount(req: Request, res: Response): Promise<void> {
    try {
      const { user_id } = req.params;

      const count = await NotificationModel.getUnreadCount(Number(user_id));

      res.status(200).json({
        status: "success",
        data: { unread_count: count },
      });
    } catch (error) {
      console.error("Get unread count error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getNotificationsByType(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { user_id } = req.params;
      const { type } = req.params;
      const { limit = "20" } = req.query;

      const notifications = await NotificationModel.getByType(
        Number(user_id),
        type,
        Number(limit)
      );

      res.status(200).json({
        status: "success",
        data: notifications,
      });
    } catch (error) {
      console.error("Get notifications by type error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async markAsRead(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const notification = await NotificationModel.findById(Number(id));
      if (!notification) {
        res.status(404).json({
          status: "error",
          message: "Notification not found",
        });
        return;
      }

      await NotificationModel.markAsRead(Number(id));

      res.status(200).json({
        status: "success",
        message: "Notification marked as read",
      });
    } catch (error) {
      console.error("Mark as read error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async markAllAsRead(req: Request, res: Response): Promise<void> {
    try {
      const { user_id } = req.params;

      await NotificationModel.markAllAsRead(Number(user_id));

      res.status(200).json({
        status: "success",
        message: "All notifications marked as read",
      });
    } catch (error) {
      console.error("Mark all as read error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  /**
   * Send notification using the new notification service
   */
  static async sendNotification(req: Request, res: Response): Promise<void> {
    try {
      const { userId, type, data, overrides } = req.body;

      if (!userId || !type) {
        res.status(400).json({
          status: "error",
          message: "User ID and notification type are required",
        });
        return;
      }

      const notificationData: NotificationData = {
        userId,
        type,
        data,
        overrides,
      };

      const results = await notificationService.sendNotification(
        notificationData
      );

      res.status(200).json({
        status: "success",
        message: "Notification sent successfully",
        data: {
          channels_sent: results,
          notification_type: type,
          user_id: userId,
        },
      });
    } catch (error) {
      console.error("Send notification error:", error);
      res.status(500).json({
        status: "error",
        message:
          error instanceof Error ? error.message : "Internal server error",
      });
    }
  }

  /**
   * Send bulk notifications to multiple users
   */
  static async sendBulkNotification(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { userIds, type, data, overrides } = req.body;

      if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
        res.status(400).json({
          status: "error",
          message: "User IDs array is required and must not be empty",
        });
        return;
      }

      if (!type) {
        res.status(400).json({
          status: "error",
          message: "Notification type is required",
        });
        return;
      }

      const results = await notificationService.sendBulkNotification(userIds, {
        type,
        data,
        overrides,
      });

      res.status(200).json({
        status: "success",
        message: "Bulk notification completed",
        data: {
          total_users: userIds.length,
          successful: results.successful,
          failed: results.failed,
          results: results.results,
        },
      });
    } catch (error) {
      console.error("Send bulk notification error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  /**
   * Get available notification types
   */
  static async getNotificationTypes(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const types = notificationService.getAvailableTypes();
      const templates = types.map((type) => {
        const template = notificationService.getTemplate(type);
        return {
          type,
          title: template?.title,
          priority: template?.priority,
          channels: template?.channels,
        };
      });

      res.status(200).json({
        status: "success",
        message: "Available notification types",
        data: {
          types: templates,
          total: types.length,
        },
      });
    } catch (error) {
      console.error("Get notification types error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  /**
   * Get notification template details
   */
  static async getNotificationTemplate(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { type } = req.params;

      const template = notificationService.getTemplate(type);
      if (!template) {
        res.status(404).json({
          status: "error",
          message: "Notification template not found",
        });
        return;
      }

      res.status(200).json({
        status: "success",
        data: template,
      });
    } catch (error) {
      console.error("Get notification template error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  /**
   * Test notification sending
   */
  static async testNotification(req: Request, res: Response): Promise<void> {
    try {
      const { userId, type } = req.body;

      if (!userId) {
        res.status(400).json({
          status: "error",
          message: "User ID is required",
        });
        return;
      }

      // Use a default test type if none provided
      const notificationType = type || "general_test";

      // Check if user exists
      const user = await UserModel.findById(userId);
      if (!user) {
        res.status(404).json({
          status: "error",
          message: "User not found",
        });
        return;
      }

      const testData = {
        timestamp: new Date().toLocaleString(),
        ip: req.ip || "Unknown",
        amount: "100.00",
        transaction_type: "test",
      };

      const results = await notificationService.sendNotification({
        userId,
        type: notificationType,
        data: testData,
      });

      res.status(200).json({
        status: "success",
        message: "Test notification sent",
        data: {
          user_id: userId,
          type: notificationType,
          channels_sent: results,
        },
      });
    } catch (error) {
      console.error("Test notification error:", error);
      res.status(500).json({
        status: "error",
        message:
          error instanceof Error ? error.message : "Internal server error",
      });
    }
  }

  static async deleteNotification(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const notification = await NotificationModel.findById(Number(id));
      if (!notification) {
        res.status(404).json({
          status: "error",
          message: "Notification not found",
        });
        return;
      }

      await NotificationModel.delete(Number(id));

      res.status(200).json({
        status: "success",
        message: "Notification deleted successfully",
      });
    } catch (error) {
      console.error("Delete notification error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }
}
