/// <reference path="../types/user.d.ts" />
/// <reference path="../types/notification.d.ts" />
/// <reference path="../types/transaction.d.ts" />

import { NotificationModel } from "../models/Notification";
import { UserModel } from "../models/User";
import emailService from "./emailService";

export type NotificationChannel = "email" | "in_app" | "push" | "sms";

export interface NotificationTemplate {
  type: string;
  title: string;
  message: string;
  emailSubject?: string;
  emailHtml?: string;
  priority: "low" | "medium" | "high";
  channels: NotificationChannel[];
}

export interface NotificationData {
  userId: number;
  type: string;
  data?: Record<string, any>;
  overrides?: {
    title?: string;
    message?: string;
    priority?: "low" | "medium" | "high";
    channels?: NotificationChannel[];
  };
}

class NotificationService {
  private templates: Map<string, NotificationTemplate> = new Map();

  constructor() {
    this.initializeTemplates();
  }

  /**
   * Initialize notification templates
   */
  private initializeTemplates(): void {
    // User Registration Templates
    this.templates.set("user_registered", {
      type: "user_registered",
      title: "Welcome to Springwell Bank!",
      message:
        "Your account has been successfully created. Welcome to our banking family!",
      emailSubject: "Welcome to Springwell Bank! 🎉",
      priority: "medium",
      channels: ["email", "in_app"],
    });

    // Authentication Templates
    this.templates.set("login_success", {
      type: "login_success",
      title: "New Login Detected",
      message:
        "A new login was detected on your account at {timestamp} from IP {ip}",
      emailSubject: "New Login to Your Springwell Bank Account",
      priority: "medium",
      channels: ["email", "in_app"],
    });

    this.templates.set("suspicious_login", {
      type: "suspicious_login",
      title: "Suspicious Login Attempt",
      message:
        "A suspicious login attempt was detected on your account. If this wasn't you, please contact support immediately.",
      emailSubject: "🚨 Suspicious Login Attempt Detected",
      priority: "high",
      channels: ["email", "in_app", "push"],
    });

    this.templates.set("password_changed", {
      type: "password_changed",
      title: "Password Changed Successfully",
      message:
        "Your account password has been changed successfully at {timestamp}",
      emailSubject: "Password Changed - Springwell Bank",
      priority: "high",
      channels: ["email", "in_app"],
    });

    // Transaction Templates
    this.templates.set("transaction_created", {
      type: "transaction_created",
      title: "Transaction Initiated",
      message:
        "{transaction_type} of ${amount} has been initiated from your account",
      emailSubject: "Transaction Alert: {transaction_type} - ${amount}",
      priority: "medium",
      channels: ["email", "in_app", "push"],
    });

    this.templates.set("transaction_completed", {
      type: "transaction_completed",
      title: "Transaction Completed",
      message:
        "{transaction_type} of ${amount} has been completed successfully",
      emailSubject: "Transaction Completed: {transaction_type} - ${amount}",
      priority: "medium",
      channels: ["email", "in_app"],
    });

    this.templates.set("transaction_failed", {
      type: "transaction_failed",
      title: "Transaction Failed",
      message: "{transaction_type} of ${amount} has failed. Reason: {reason}",
      emailSubject: "Transaction Failed: {transaction_type} - ${amount}",
      priority: "high",
      channels: ["email", "in_app", "push"],
    });

    this.templates.set("large_transaction", {
      type: "large_transaction",
      title: "Large Transaction Alert",
      message:
        "A large {transaction_type} of ${amount} has been processed on your account",
      emailSubject: "💰 Large Transaction Alert - ${amount}",
      priority: "high",
      channels: ["email", "in_app", "push"],
    });

    // Account Templates
    this.templates.set("account_created", {
      type: "account_created",
      title: "New Account Created",
      message:
        "Your new {account_type} account has been created successfully with account number {account_number}",
      emailSubject: "New Account Created - {account_type}",
      priority: "medium",
      channels: ["email", "in_app"],
    });

    this.templates.set("low_balance", {
      type: "low_balance",
      title: "Low Balance Alert",
      message:
        "Your account balance is low (${balance}). Consider making a deposit to avoid insufficient funds.",
      emailSubject: "⚠️ Low Balance Alert - ${balance}",
      priority: "medium",
      channels: ["email", "in_app", "push"],
    });

    this.templates.set("account_locked", {
      type: "account_locked",
      title: "Account Temporarily Locked",
      message:
        "Your account has been temporarily locked due to multiple failed login attempts. It will be unlocked in {duration} minutes.",
      emailSubject: "🔒 Account Temporarily Locked",
      priority: "high",
      channels: ["email", "in_app", "push"],
    });

    this.templates.set("account_unlocked", {
      type: "account_unlocked",
      title: "Account Unlocked",
      message: "Your account has been unlocked and is now available for use.",
      emailSubject: "✅ Account Unlocked",
      priority: "medium",
      channels: ["email", "in_app"],
    });

    // OTP Templates
    this.templates.set("otp_generated", {
      type: "otp_generated",
      title: "OTP Generated for Transaction",
      message:
        "An OTP has been generated for your transaction approval. Please check with your admin for the code.",
      emailSubject: "OTP Generated for Transaction Approval",
      priority: "medium",
      channels: ["in_app"],
    });

    this.templates.set("otp_expired", {
      type: "otp_expired",
      title: "OTP Expired",
      message:
        "Your OTP for transaction approval has expired. Please request a new one.",
      emailSubject: "OTP Expired - Request New Code",
      priority: "medium",
      channels: ["in_app", "push"],
    });

    // Admin Templates
    this.templates.set("admin_action", {
      type: "admin_action",
      title: "Admin Action on Account",
      message:
        "An administrator has performed an action on your account: {action}",
      emailSubject: "Admin Action Notification",
      priority: "high",
      channels: ["email", "in_app"],
    });

    this.templates.set("account_funded", {
      type: "account_funded",
      title: "Account Funded by Admin",
      message:
        "Your account has been funded with ${amount} by an administrator",
      emailSubject: "💰 Account Funded - ${amount}",
      priority: "medium",
      channels: ["email", "in_app", "push"],
    });

    // System Templates
    this.templates.set("maintenance_scheduled", {
      type: "maintenance_scheduled",
      title: "Scheduled Maintenance Notice",
      message:
        "Scheduled maintenance is planned for {date} from {start_time} to {end_time}. Services may be temporarily unavailable.",
      emailSubject: "🔧 Scheduled Maintenance Notice",
      priority: "medium",
      channels: ["email", "in_app"],
    });

    this.templates.set("service_restored", {
      type: "service_restored",
      title: "Service Restored",
      message:
        "All services have been restored and are now operating normally.",
      emailSubject: "✅ Service Restored",
      priority: "medium",
      channels: ["email", "in_app"],
    });
  }

  /**
   * Send notification using multiple channels
   */
  async sendNotification(notificationData: NotificationData): Promise<{
    inApp: boolean;
    email: boolean;
    push: boolean;
    sms: boolean;
  }> {
    const template = this.templates.get(notificationData.type);
    if (!template) {
      throw new Error(
        `Unknown notification template: ${notificationData.type}`
      );
    }

    const user = await UserModel.findById(notificationData.userId);
    if (!user) {
      throw new Error(`User not found: ${notificationData.userId}`);
    }

    // Apply overrides
    const finalTemplate = {
      ...template,
      ...notificationData.overrides,
    };

    // Replace template variables
    const processedTitle = this.processTemplate(
      finalTemplate.title,
      notificationData.data
    );
    const processedMessage = this.processTemplate(
      finalTemplate.message,
      notificationData.data
    );

    const results = {
      inApp: false,
      email: false,
      push: false,
      sms: false,
    };

    // Send to each channel
    if (finalTemplate.channels.includes("in_app")) {
      results.inApp = await this.sendInAppNotification(user, {
        type: notificationData.type,
        title: processedTitle,
        message: processedMessage,
        priority: finalTemplate.priority,
        relatedTransactionId: notificationData.data?.transaction_id,
      });
    }

    if (finalTemplate.channels.includes("email")) {
      results.email = await this.sendEmailNotification(user, {
        type: notificationData.type,
        title: processedTitle,
        message: processedMessage,
        subject: this.processTemplate(
          finalTemplate.emailSubject || processedTitle,
          notificationData.data
        ),
        data: notificationData.data,
      });
    }

    if (finalTemplate.channels.includes("push")) {
      results.push = await this.sendPushNotification(user, {
        title: processedTitle,
        message: processedMessage,
        data: notificationData.data,
      });
    }

    if (finalTemplate.channels.includes("sms")) {
      results.sms = await this.sendSMSNotification(user, {
        message: processedMessage,
        data: notificationData.data,
      });
    }

    return results;
  }

  /**
   * Process template variables
   */
  private processTemplate(
    template: string,
    data?: Record<string, any>
  ): string {
    if (!data) return template;

    let processed = template;
    Object.entries(data).forEach(([key, value]) => {
      const placeholder = `{${key}}`;
      processed = processed.replace(
        new RegExp(placeholder, "g"),
        String(value)
      );
    });

    return processed;
  }

  /**
   * Send in-app notification
   */
  private async sendInAppNotification(
    user: User,
    notificationData: {
      type: string;
      title: string;
      message: string;
      priority: "low" | "medium" | "high";
      relatedTransactionId?: string;
    }
  ): Promise<boolean> {
    try {
      const notificationType = this.mapToNotificationType(
        notificationData.type
      );

      await NotificationModel.create({
        user_id: user.id,
        notification_type: notificationType,
        title: notificationData.title,
        message: notificationData.message,
        priority: notificationData.priority,
        related_transaction_id: notificationData.relatedTransactionId,
      });

      console.log(
        `📱 In-app notification sent to user ${user.user_id}: ${notificationData.title}`
      );
      return true;
    } catch (error) {
      console.error("Failed to send in-app notification:", error);
      return false;
    }
  }

  /**
   * Send email notification
   */
  private async sendEmailNotification(
    user: User,
    emailData: {
      type: string;
      title: string;
      message: string;
      subject: string;
      data?: Record<string, any>;
    }
  ): Promise<boolean> {
    try {
      // Use existing email service for specific types
      if (emailData.type === "user_registered") {
        await emailService.sendWelcomeEmail(user);
      } else if (emailData.type.includes("login")) {
        const loginInfo = {
          ipAddress: emailData.data?.ip || "Unknown",
          userAgent: emailData.data?.user_agent || "Unknown",
          timestamp: new Date(emailData.data?.timestamp || Date.now()),
        };
        await emailService.sendLoginNotificationEmail(user, loginInfo);
      } else if (emailData.type.includes("transaction")) {
        if (emailData.data?.transaction) {
          await emailService.sendTransactionEmail(
            user,
            emailData.data.transaction
          );
        }
      } else {
        // Send generic notification email
        await this.sendGenericEmail(user, emailData);
      }

      console.log(
        `📧 Email notification sent to ${user.email}: ${emailData.subject}`
      );
      return true;
    } catch (error) {
      console.error("Failed to send email notification:", error);
      return false;
    }
  }

  /**
   * Send generic email notification
   */
  private async sendGenericEmail(
    user: User,
    emailData: {
      title: string;
      message: string;
      subject: string;
    }
  ): Promise<void> {
    // This would use the email service to send a generic notification email
    // For now, we'll log it
    console.log(`Would send generic email to ${user.email}:`, emailData);
  }

  /**
   * Send push notification
   */
  private async sendPushNotification(
    user: User,
    pushData: {
      title: string;
      message: string;
      data?: Record<string, any>;
    }
  ): Promise<boolean> {
    try {
      // Implement push notification logic here
      // This could integrate with Firebase Cloud Messaging, OneSignal, etc.
      console.log(
        `🔔 Push notification sent to user ${user.user_id}: ${pushData.title}`
      );
      return true;
    } catch (error) {
      console.error("Failed to send push notification:", error);
      return false;
    }
  }

  /**
   * Send SMS notification
   */
  private async sendSMSNotification(
    user: User,
    smsData: {
      message: string;
      data?: Record<string, any>;
    }
  ): Promise<boolean> {
    try {
      // Implement SMS notification logic here
      // This could integrate with Twilio, AWS SNS, etc.
      console.log(
        `📱 SMS notification sent to ${user.phone_number}: ${smsData.message}`
      );
      return true;
    } catch (error) {
      console.error("Failed to send SMS notification:", error);
      return false;
    }
  }

  /**
   * Map notification type to database enum
   */
  private mapToNotificationType(
    type: string
  ): "transaction" | "security" | "account" | "general" {
    if (type.includes("transaction") || type.includes("otp"))
      return "transaction";
    if (
      type.includes("login") ||
      type.includes("password") ||
      type.includes("locked")
    )
      return "security";
    if (
      type.includes("account") ||
      type.includes("balance") ||
      type.includes("funded")
    )
      return "account";
    return "general";
  }

  /**
   * Bulk send notifications to multiple users
   */
  async sendBulkNotification(
    userIds: number[],
    notificationData: Omit<NotificationData, "userId">
  ): Promise<{
    successful: number;
    failed: number;
    results: Array<{ userId: number; success: boolean; error?: string }>;
  }> {
    const results = [];
    let successful = 0;
    let failed = 0;

    for (const userId of userIds) {
      try {
        await this.sendNotification({ ...notificationData, userId });
        results.push({ userId, success: true });
        successful++;
      } catch (error) {
        results.push({
          userId,
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        });
        failed++;
      }
    }

    return { successful, failed, results };
  }

  /**
   * Get notification template
   */
  getTemplate(type: string): NotificationTemplate | undefined {
    return this.templates.get(type);
  }

  /**
   * Get all available notification types
   */
  getAvailableTypes(): string[] {
    return Array.from(this.templates.keys());
  }

  /**
   * Register a new notification template
   */
  registerTemplate(type: string, template: NotificationTemplate): void {
    this.templates.set(type, template);
  }
}

// Create singleton instance
const notificationService = new NotificationService();

export { NotificationService };
export default notificationService;
