import nodemailer from "nodemailer";

interface EmailConfig {
  host: string;
  port: number;
  secure: boolean;
  auth: {
    user: string;
    pass: string;
  };
}

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    const emailConfig: EmailConfig = {
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER || "",
        pass: process.env.SMTP_PASS || "",
      },
    };

    this.transporter = nodemailer.createTransport(emailConfig);
  }

  /**
   * Send welcome email to new user
   */
  async sendWelcomeEmail(user: User): Promise<void> {
    try {
      const emailOptions: EmailOptions = {
        to: user.email,
        subject: "Welcome to Springwell Bank! 🎉",
        html: this.generateWelcomeEmailHTML(user),
        text: this.generateWelcomeEmailText(user),
      };

      await this.sendEmail(emailOptions);
      console.log(`✅ Welcome email sent to ${user.email}`);
    } catch (error) {
      console.error(`❌ Failed to send welcome email to ${user.email}:`, error);
    }
  }

  /**
   * Send transaction notification email
   */
  async sendTransactionEmail(
    user: User,
    transaction: Transaction
  ): Promise<void> {
    try {
      const emailOptions: EmailOptions = {
        to: user.email,
        subject: `Transaction Alert: ${transaction.transaction_type} - $${transaction.amount}`,
        html: this.generateTransactionEmailHTML(user, transaction),
        text: this.generateTransactionEmailText(user, transaction),
      };

      await this.sendEmail(emailOptions);
      console.log(
        `✅ Transaction email sent to ${user.email} for transaction ${transaction.id}`
      );
    } catch (error) {
      console.error(
        `❌ Failed to send transaction email to ${user.email}:`,
        error
      );
    }
  }

  /**
   * Send login notification email
   */
  async sendLoginNotificationEmail(
    user: User,
    loginInfo: { ipAddress?: string; userAgent?: string; timestamp: Date }
  ): Promise<void> {
    try {
      const emailOptions: EmailOptions = {
        to: user.email,
        subject: "New Login to Your Springwell Bank Account",
        html: this.generateLoginNotificationHTML(user, loginInfo),
        text: this.generateLoginNotificationText(user, loginInfo),
      };

      await this.sendEmail(emailOptions);
      console.log(`✅ Login notification email sent to ${user.email}`);
    } catch (error) {
      console.error(
        `❌ Failed to send login notification email to ${user.email}:`,
        error
      );
    }
  }

  /**
   * Send generic email
   */
  private async sendEmail(options: EmailOptions): Promise<void> {
    const mailOptions = {
      from: `"Springwell Bank" <${
        process.env.SMTP_FROM || process.env.SMTP_USER
      }>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    };

    await this.transporter.sendMail(mailOptions);
  }

  /**
   * Generate welcome email HTML
   */
  private generateWelcomeEmailHTML(user: User): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Welcome to Springwell Bank</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; padding: 12px 24px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; font-size: 14px; color: #666; }
          .highlight { background: #e3f2fd; padding: 15px; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🏦 Welcome to Springwell Bank!</h1>
            <p>Your journey to better banking starts here</p>
          </div>
          <div class="content">
            <h2>Hello ${user.first_name}!</h2>
            <p>Thank you for joining Springwell Bank. We're excited to have you as part of our growing community of satisfied customers.</p>
            
            <div class="highlight">
              <h3>🎯 What's Next?</h3>
              <ul>
                <li><strong>Create your first account</strong> - Set up checking, savings, or business accounts</li>
                <li><strong>Explore our features</strong> - Transfers, payments, and beneficiary management</li>
                <li><strong>Set up beneficiaries</strong> - Add trusted contacts for easy transfers</li>
                <li><strong>Secure transactions</strong> - All operations protected with OTP verification</li>
              </ul>
            </div>

            <p><strong>Account Details:</strong></p>
            <ul>
              <li>User ID: ${user.user_id}</li>
              <li>Email: ${user.email}</li>
              <li>Phone: ${user.phone_number}</li>
              <li>Registration Date: ${new Date(
                user.created_at
              ).toLocaleDateString()}</li>
            </ul>

            <div style="text-align: center;">
              <a href="${
                process.env.FRONTEND_URL || "https://springwell.com"
              }" class="button">
                Get Started Now
              </a>
            </div>

            <div class="highlight">
              <h3>🔒 Security First</h3>
              <p>Your security is our priority. All transactions require OTP verification, and our admin team oversees all operations to ensure your funds are safe.</p>
            </div>
          </div>
          <div class="footer">
            <p>Thank you for choosing Springwell Bank!</p>
            <p>If you have any questions, contact our support team at <a href="mailto:support@springwell.com">support@springwell.com</a></p>
            <p>&copy; ${new Date().getFullYear()} Springwell Bank. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate welcome email text version
   */
  private generateWelcomeEmailText(user: User): string {
    return `
Welcome to Springwell Bank!

Hello ${user.first_name}!

Thank you for joining Springwell Bank. We're excited to have you as part of our growing community.

Account Details:
- User ID: ${user.user_id}
- Email: ${user.email}
- Phone: ${user.phone_number}
- Registration Date: ${new Date(user.created_at).toLocaleDateString()}

What's Next?
- Create your first account (checking, savings, or business)
- Explore our transfer and payment features
- Set up trusted beneficiaries
- Experience secure OTP-protected transactions

Your security is our priority. All transactions require OTP verification.

Visit: ${process.env.FRONTEND_URL || "https://springwell.com"}

For support, email: support@springwell.com

© ${new Date().getFullYear()} Springwell Bank. All rights reserved.
    `;
  }

  /**
   * Generate transaction email HTML
   */
  private generateTransactionEmailHTML(
    user: User,
    transaction: Transaction
  ): string {
    const isDebit =
      transaction.transaction_type === "withdrawal" ||
      (transaction.transaction_type === "transfer" &&
        transaction.from_account_id);
    const transactionIcon = isDebit ? "💸" : "💰";
    const statusColor =
      transaction.status === "completed"
        ? "#4caf50"
        : transaction.status === "pending"
        ? "#ff9800"
        : "#f44336";

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Transaction Alert</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: ${statusColor}; color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .transaction-box { background: white; padding: 20px; border-radius: 5px; border-left: 4px solid ${statusColor}; margin: 20px 0; }
          .amount { font-size: 24px; font-weight: bold; color: ${statusColor}; text-align: center; margin: 15px 0; }
          .details { background: #e8f5e8; padding: 15px; border-radius: 5px; margin: 15px 0; }
          .footer { text-align: center; margin-top: 20px; font-size: 14px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>${transactionIcon} Transaction Alert</h1>
            <p>Activity on your Springwell Bank account</p>
          </div>
          <div class="content">
            <h2>Hello ${user.first_name}!</h2>
            <p>A transaction has been processed on your account.</p>
            
            <div class="transaction-box">
              <h3>Transaction Details</h3>
              <div class="amount">$${transaction.amount}</div>
              <div class="details">
                <p><strong>Type:</strong> ${
                  transaction.transaction_type.charAt(0).toUpperCase() +
                  transaction.transaction_type.slice(1)
                }</p>
                <p><strong>Status:</strong> ${
                  transaction.status.charAt(0).toUpperCase() +
                  transaction.status.slice(1)
                }</p>
                <p><strong>Transaction ID:</strong> ${
                  transaction.transaction_id
                }</p>
                <p><strong>Date:</strong> ${new Date(
                  transaction.created_at
                ).toLocaleString()}</p>
                <p><strong>Description:</strong> ${
                  transaction.description || "N/A"
                }</p>
                ${
                  transaction.reference
                    ? `<p><strong>Reference:</strong> ${transaction.reference}</p>`
                    : ""
                }
              </div>
            </div>

            <div style="background: #fff3cd; padding: 15px; border-radius: 5px; border-left: 4px solid #ffc107;">
              <h4>🔒 Security Notice</h4>
              <p>If you did not initiate this transaction, please contact our support team immediately at <a href="mailto:security@springwell.com">security@springwell.com</a></p>
            </div>
          </div>
          <div class="footer">
            <p>Springwell Bank - Secure Banking Solutions</p>
            <p>For support: <a href="mailto:support@springwell.com">support@springwell.com</a></p>
            <p>&copy; ${new Date().getFullYear()} Springwell Bank. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate transaction email text version
   */
  private generateTransactionEmailText(
    user: User,
    transaction: Transaction
  ): string {
    return `
Transaction Alert - Springwell Bank

Hello ${user.first_name}!

A transaction has been processed on your account.

Transaction Details:
- Amount: $${transaction.amount}
- Type: ${
      transaction.transaction_type.charAt(0).toUpperCase() +
      transaction.transaction_type.slice(1)
    }
- Status: ${
      transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)
    }
- Transaction ID: ${transaction.transaction_id}
- Date: ${new Date(transaction.created_at).toLocaleString()}
- Description: ${transaction.description || "N/A"}
${transaction.reference ? `- Reference: ${transaction.reference}` : ""}

SECURITY NOTICE:
If you did not initiate this transaction, please contact our support team immediately at security@springwell.com

For support: support@springwell.com
© ${new Date().getFullYear()} Springwell Bank. All rights reserved.
    `;
  }

  /**
   * Generate login notification HTML
   */
  private generateLoginNotificationHTML(
    user: User,
    loginInfo: { ipAddress?: string; userAgent?: string; timestamp: Date }
  ): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>Login Alert</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #2196f3 0%, #21cbf3 100%); color: white; padding: 20px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .login-box { background: white; padding: 20px; border-radius: 5px; border-left: 4px solid #2196f3; margin: 20px 0; }
          .security-notice { background: #fff3cd; padding: 15px; border-radius: 5px; border-left: 4px solid #ffc107; margin: 20px 0; }
          .footer { text-align: center; margin-top: 20px; font-size: 14px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Login Alert</h1>
            <p>New login to your Springwell Bank account</p>
          </div>
          <div class="content">
            <h2>Hello ${user.first_name}!</h2>
            <p>We detected a new login to your Springwell Bank account.</p>
            
            <div class="login-box">
              <h3>Login Details</h3>
              <p><strong>Time:</strong> ${loginInfo.timestamp.toLocaleString()}</p>
              <p><strong>IP Address:</strong> ${
                loginInfo.ipAddress || "Not available"
              }</p>
              <p><strong>Device/Browser:</strong> ${this.parseUserAgent(
                loginInfo.userAgent || ""
              )}</p>
              <p><strong>Account:</strong> ${user.email}</p>
            </div>

            <div class="security-notice">
              <h4>🛡️ Was this you?</h4>
              <p>If you recognize this login, no action is required.</p>
              <p><strong>If this wasn't you:</strong></p>
              <ul>
                <li>Change your password immediately</li>
                <li>Contact our security team at <a href="mailto:security@springwell.com">security@springwell.com</a></li>
                <li>Review your account for any unauthorized activity</li>
              </ul>
            </div>

            <div style="background: #e8f5e8; padding: 15px; border-radius: 5px;">
              <h4>💡 Security Tips</h4>
              <ul>
                <li>Use a strong, unique password for your account</li>
                <li>Enable two-factor authentication when available</li>
                <li>Never share your login credentials</li>
                <li>Always log out from shared computers</li>
              </ul>
            </div>
          </div>
          <div class="footer">
            <p>This is an automated security notification</p>
            <p>Springwell Bank - Your Security is Our Priority</p>
            <p>&copy; ${new Date().getFullYear()} Springwell Bank. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate login notification text version
   */
  private generateLoginNotificationText(
    user: User,
    loginInfo: { ipAddress?: string; userAgent?: string; timestamp: Date }
  ): string {
    return `
Login Alert - Springwell Bank

Hello ${user.first_name}!

We detected a new login to your Springwell Bank account.

Login Details:
- Time: ${loginInfo.timestamp.toLocaleString()}
- IP Address: ${loginInfo.ipAddress || "Not available"}
- Device/Browser: ${this.parseUserAgent(loginInfo.userAgent || "")}
- Account: ${user.email}

Was this you?
If you recognize this login, no action is required.

If this wasn't you:
- Change your password immediately
- Contact our security team at security@springwell.com
- Review your account for any unauthorized activity

Security Tips:
- Use a strong, unique password
- Enable two-factor authentication
- Never share your login credentials
- Always log out from shared computers

This is an automated security notification.
© ${new Date().getFullYear()} Springwell Bank. All rights reserved.
    `;
  }

  /**
   * Parse user agent string for readable device/browser info
   */
  private parseUserAgent(userAgent: string): string {
    if (!userAgent) return "Unknown device/browser";

    // Simple user agent parsing
    if (userAgent.includes("Chrome")) return "Chrome Browser";
    if (userAgent.includes("Firefox")) return "Firefox Browser";
    if (userAgent.includes("Safari")) return "Safari Browser";
    if (userAgent.includes("Edge")) return "Edge Browser";
    if (userAgent.includes("Mobile")) return "Mobile Device";

    return userAgent.substring(0, 50) + "...";
  }

  /**
   * Test email configuration
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      console.log("✅ Email service is ready");
      return true;
    } catch (error) {
      console.error("❌ Email service configuration error:", error);
      return false;
    }
  }
}

// Create singleton instance
const emailService = new EmailService();

export { EmailService };
export default emailService;
