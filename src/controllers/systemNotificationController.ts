/// <reference path="../types/user.d.ts" />
/// <reference path="../types/notification.d.ts" />

import { Request, Response } from "express";
import notificationService from "../services/notificationService";
import balanceMonitoringService from "../services/balanceMonitoringService";
import { UserModel } from "../models/User";

export class SystemNotificationController {
  /**
   * Send system-wide maintenance notification
   */
  static async sendMaintenanceNotification(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { date, start_time, end_time, description } = req.body;

      if (!date || !start_time || !end_time) {
        res.status(400).json({
          status: "error",
          message: "Date, start time, and end time are required",
        });
        return;
      }

      // Get all users
      const users = await UserModel.findAll();
      const userIds = users.map((user) => user.id);

      const results = await notificationService.sendBulkNotification(userIds, {
        type: "maintenance_scheduled",
        data: {
          date,
          start_time,
          end_time,
          description: description || "Scheduled system maintenance",
        },
      });

      res.status(200).json({
        status: "success",
        message: "Maintenance notification sent to all users",
        data: results,
      });
    } catch (error) {
      console.error("Send maintenance notification error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  /**
   * Send service restored notification
   */
  static async sendServiceRestoredNotification(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      // Get all users
      const users = await UserModel.findAll();
      const userIds = users.map((user) => user.id);

      const results = await notificationService.sendBulkNotification(userIds, {
        type: "service_restored",
        data: {
          timestamp: new Date().toLocaleString(),
        },
      });

      res.status(200).json({
        status: "success",
        message: "Service restored notification sent to all users",
        data: results,
      });
    } catch (error) {
      console.error("Send service restored notification error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  /**
   * Send admin action notification to specific user
   */
  static async sendAdminActionNotification(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { userId, action, details } = req.body;

      if (!userId || !action) {
        res.status(400).json({
          status: "error",
          message: "User ID and action are required",
        });
        return;
      }

      const results = await notificationService.sendNotification({
        userId,
        type: "admin_action",
        data: {
          action,
          details: details || "",
          timestamp: new Date().toLocaleString(),
        },
      });

      res.status(200).json({
        status: "success",
        message: "Admin action notification sent",
        data: {
          user_id: userId,
          action,
          channels_sent: results,
        },
      });
    } catch (error) {
      console.error("Send admin action notification error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  /**
   * Send account funded notification
   */
  static async sendAccountFundedNotification(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { userId, amount, currency, adminName } = req.body;

      if (!userId || !amount) {
        res.status(400).json({
          status: "error",
          message: "User ID and amount are required",
        });
        return;
      }

      const results = await notificationService.sendNotification({
        userId,
        type: "account_funded",
        data: {
          amount: amount.toString(),
          currency: currency || "USD",
          admin_name: adminName || "Administrator",
          timestamp: new Date().toLocaleString(),
        },
      });

      res.status(200).json({
        status: "success",
        message: "Account funded notification sent",
        data: {
          user_id: userId,
          amount,
          channels_sent: results,
        },
      });
    } catch (error) {
      console.error("Send account funded notification error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  /**
   * Run balance check for all accounts
   */
  static async runBalanceCheck(req: Request, res: Response): Promise<void> {
    try {
      console.log("🔍 Running system-wide balance check...");
      const results = await balanceMonitoringService.bulkBalanceCheck();

      res.status(200).json({
        status: "success",
        message: "Balance check completed",
        data: results,
      });
    } catch (error) {
      console.error("Balance check error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  /**
   * Update balance thresholds
   */
  static async updateBalanceThresholds(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { thresholds } = req.body;

      if (!thresholds || !Array.isArray(thresholds)) {
        res.status(400).json({
          status: "error",
          message: "Thresholds array is required",
        });
        return;
      }

      for (const threshold of thresholds) {
        if (threshold.accountType && typeof threshold.threshold === "number") {
          balanceMonitoringService.setBalanceThreshold(
            threshold.accountType,
            threshold.threshold
          );
        }
      }

      const currentThresholds = balanceMonitoringService.getBalanceThresholds();

      res.status(200).json({
        status: "success",
        message: "Balance thresholds updated",
        data: {
          thresholds: currentThresholds,
        },
      });
    } catch (error) {
      console.error("Update balance thresholds error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  /**
   * Get current balance thresholds
   */
  static async getBalanceThresholds(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const thresholds = balanceMonitoringService.getBalanceThresholds();

      res.status(200).json({
        status: "success",
        data: {
          thresholds,
        },
      });
    } catch (error) {
      console.error("Get balance thresholds error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  /**
   * Send password change notification
   */
  static async sendPasswordChangeNotification(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { userId } = req.body;

      if (!userId) {
        res.status(400).json({
          status: "error",
          message: "User ID is required",
        });
        return;
      }

      const results = await notificationService.sendNotification({
        userId,
        type: "password_changed",
        data: {
          timestamp: new Date().toLocaleString(),
        },
      });

      res.status(200).json({
        status: "success",
        message: "Password change notification sent",
        data: {
          user_id: userId,
          channels_sent: results,
        },
      });
    } catch (error) {
      console.error("Send password change notification error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  /**
   * Send OTP notifications
   */
  static async sendOTPNotification(req: Request, res: Response): Promise<void> {
    try {
      const { userId, type = "otp_generated" } = req.body;

      if (!userId) {
        res.status(400).json({
          status: "error",
          message: "User ID is required",
        });
        return;
      }

      const validOTPTypes = ["otp_generated", "otp_expired"];
      if (!validOTPTypes.includes(type)) {
        res.status(400).json({
          status: "error",
          message: `Invalid OTP notification type. Must be one of: ${validOTPTypes.join(
            ", "
          )}`,
        });
        return;
      }

      const results = await notificationService.sendNotification({
        userId,
        type,
        data: {
          timestamp: new Date().toLocaleString(),
        },
      });

      res.status(200).json({
        status: "success",
        message: `${type} notification sent`,
        data: {
          user_id: userId,
          type,
          channels_sent: results,
        },
      });
    } catch (error) {
      console.error("Send OTP notification error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }
}
