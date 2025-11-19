import { Request, Response } from "express";
import emailService from "../services/emailService";
import { UserModel } from "../models/User";
import { TransactionModel } from "../models/Transaction";

export class EmailController {
  /**
   * Test email configuration
   */
  static async testEmailService(req: Request, res: Response): Promise<void> {
    try {
      const isReady = await emailService.testConnection();

      if (isReady) {
        res.status(200).json({
          status: "success",
          message: "Email service is working correctly",
          data: {
            smtp_host: process.env.SMTP_HOST,
            smtp_port: process.env.SMTP_PORT,
            configured: true,
          },
        });
      } else {
        res.status(503).json({
          status: "error",
          message: "Email service is not properly configured",
          data: {
            configured: false,
          },
        });
      }
    } catch (error) {
      console.error("Email service test error:", error);
      res.status(500).json({
        status: "error",
        message: "Failed to test email service",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * Send test welcome email
   */
  static async sendTestWelcomeEmail(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { user_id } = req.body;

      if (!user_id) {
        res.status(400).json({
          status: "error",
          message: "User ID is required",
        });
        return;
      }

      const user = await UserModel.findById(user_id);
      if (!user) {
        res.status(404).json({
          status: "error",
          message: "User not found",
        });
        return;
      }

      await emailService.sendWelcomeEmail(user);

      res.status(200).json({
        status: "success",
        message: "Welcome email sent successfully",
        data: {
          recipient: user.email,
          user_id: user.user_id,
        },
      });
    } catch (error) {
      console.error("Send welcome email error:", error);
      res.status(500).json({
        status: "error",
        message: "Failed to send welcome email",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * Send test transaction email
   */
  static async sendTestTransactionEmail(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { user_id, transaction_id } = req.body;

      if (!user_id || !transaction_id) {
        res.status(400).json({
          status: "error",
          message: "User ID and Transaction ID are required",
        });
        return;
      }

      const user = await UserModel.findById(user_id);
      if (!user) {
        res.status(404).json({
          status: "error",
          message: "User not found",
        });
        return;
      }

      const transaction = await TransactionModel.findByTransactionId(
        transaction_id
      );
      if (!transaction) {
        res.status(404).json({
          status: "error",
          message: "Transaction not found",
        });
        return;
      }

      await emailService.sendTransactionEmail(user, transaction);

      res.status(200).json({
        status: "success",
        message: "Transaction email sent successfully",
        data: {
          recipient: user.email,
          transaction_id: transaction.transaction_id,
          amount: transaction.amount,
          type: transaction.transaction_type,
        },
      });
    } catch (error) {
      console.error("Send transaction email error:", error);
      res.status(500).json({
        status: "error",
        message: "Failed to send transaction email",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * Send test login notification email
   */
  static async sendTestLoginNotification(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { user_id } = req.body;

      if (!user_id) {
        res.status(400).json({
          status: "error",
          message: "User ID is required",
        });
        return;
      }

      const user = await UserModel.findById(user_id);
      if (!user) {
        res.status(404).json({
          status: "error",
          message: "User not found",
        });
        return;
      }

      const loginInfo = {
        ipAddress: req.ip || req.connection.remoteAddress || "127.0.0.1",
        userAgent: req.get("User-Agent") || "Test Browser",
        timestamp: new Date(),
      };

      await emailService.sendLoginNotificationEmail(user, loginInfo);

      res.status(200).json({
        status: "success",
        message: "Login notification email sent successfully",
        data: {
          recipient: user.email,
          login_time: loginInfo.timestamp,
          ip_address: loginInfo.ipAddress,
        },
      });
    } catch (error) {
      console.error("Send login notification error:", error);
      res.status(500).json({
        status: "error",
        message: "Failed to send login notification",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  /**
   * Get email configuration status
   */
  static async getEmailConfig(req: Request, res: Response): Promise<void> {
    try {
      const config = {
        smtp_host: process.env.SMTP_HOST || "Not configured",
        smtp_port: process.env.SMTP_PORT || "Not configured",
        smtp_secure: process.env.SMTP_SECURE || "false",
        smtp_user: process.env.SMTP_USER
          ? "***configured***"
          : "Not configured",
        smtp_from: process.env.SMTP_FROM || "Not configured",
        frontend_url: process.env.FRONTEND_URL || "Not configured",
        configured: !!(
          process.env.SMTP_HOST &&
          process.env.SMTP_USER &&
          process.env.SMTP_PASS
        ),
      };

      res.status(200).json({
        status: "success",
        message: "Email configuration status",
        data: config,
      });
    } catch (error) {
      console.error("Get email config error:", error);
      res.status(500).json({
        status: "error",
        message: "Failed to get email configuration",
      });
    }
  }
}
