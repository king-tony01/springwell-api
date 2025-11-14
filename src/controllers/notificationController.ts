/// <reference path="../types/notification.d.ts" />

import { Request, Response } from "express";
import { NotificationModel } from "../models/Notification";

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
