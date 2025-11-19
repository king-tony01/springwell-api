# 🔔 Springwell Bank Notification System

A comprehensive, multi-channel notification system for the Springwell Bank API that handles all types of banking notifications including transactional alerts, security notifications, system messages, and automated balance monitoring.

## 🚀 Features

### Multi-Channel Delivery

- **Email Notifications**: Rich HTML emails with bank branding
- **In-App Notifications**: Real-time notifications within the banking app
- **Push Notifications**: Mobile and web push notifications
- **SMS Notifications**: Critical alerts via SMS (future implementation)

### Notification Types

- **Authentication**: Welcome messages, login alerts, password changes
- **Transactions**: Credit/debit alerts, transfer confirmations, payment receipts
- **Account Management**: Account creation, verification, updates
- **Security**: Suspicious activity alerts, OTP codes, security updates
- **System**: Maintenance announcements, service updates
- **Balance Monitoring**: Low balance warnings, critical balance alerts
- **Admin Actions**: Account funding, administrative notifications

### Automated Services

- **Balance Monitoring**: Automatic low balance detection and alerts
- **Scheduled Checks**: Periodic balance monitoring every 6 hours
- **Real-time Processing**: Immediate notifications on transactions
- **Bulk Operations**: System-wide notifications for maintenance

## 📁 System Architecture

```
src/
├── services/
│   ├── notificationService.ts      # Core notification service
│   ├── balanceMonitoringService.ts # Automated balance monitoring
│   └── scheduledServices.ts        # Periodic service management
├── controllers/
│   ├── notificationController.ts   # API endpoints for notifications
│   └── systemNotificationController.ts # Admin system notifications
└── routes/
    ├── notifications.ts            # User notification routes
    └── systemNotifications.ts      # System notification routes
```

## 🔧 Core Services

### NotificationService

The central service that handles all notification processing:

```typescript
// Send single notification
await NotificationService.sendNotification({
  userId: "user-123",
  type: "transaction_credit",
  channels: ["email", "in-app", "push"],
  data: {
    firstName: "John",
    amount: "100.00",
    currency: "USD",
    accountNumber: "1234567890",
    balance: "500.00",
    description: "Salary deposit",
    timestamp: new Date().toISOString(),
  },
});

// Send bulk notifications
await NotificationService.sendBulkNotification({
  userIds: ["user-1", "user-2", "user-3"],
  type: "system_maintenance",
  channels: ["email", "in-app"],
  data: {
    maintenanceStart: "2024-12-25 02:00:00 UTC",
    maintenanceEnd: "2024-12-25 06:00:00 UTC",
    affectedServices: "Online banking, Mobile app",
    supportContact: "support@springwell.com",
  },
});
```

### BalanceMonitoringService

Automated service for monitoring account balances:

```typescript
// Check specific account balance
const result = await BalanceMonitoringService.checkAccountBalance(
  "account-123",
  45.5, // current balance
  "user-123", // user ID
  "1234567890", // account number
  "savings" // account type
);

// Check all accounts (runs automatically)
await BalanceMonitoringService.checkAllAccountBalances();
```

## 📋 Notification Templates

### Available Templates

1. **Authentication**

   - `welcome` - Welcome new users
   - `login_alert` - Security login notifications
   - `password_changed` - Password change confirmations
   - `account_verification` - Email verification

2. **Transactions**

   - `transaction_credit` - Money received
   - `transaction_debit` - Money sent/spent
   - `transfer_sent` - Transfer confirmations
   - `transfer_received` - Incoming transfers
   - `payment_processed` - Bill payments

3. **Account Management**

   - `account_created` - New account setup
   - `account_updated` - Account modifications
   - `beneficiary_added` - New beneficiary added

4. **Security & OTP**

   - `otp_code` - One-time passwords
   - `security_alert` - Security warnings
   - `suspicious_activity` - Fraud alerts

5. **Balance Monitoring**

   - `low_balance_warning` - Low balance alerts
   - `critical_balance_alert` - Very low balance warnings

6. **System Notifications**
   - `system_maintenance` - Maintenance announcements
   - `service_update` - System updates
   - `admin_action` - Administrative notifications

### Template Variables

Templates support dynamic variable substitution:

```typescript
const template = {
  subject: "Welcome to Springwell Bank, {{firstName}}!",
  body: "Hello {{firstName}}, your account {{accountNumber}} is ready.",
  variables: ["firstName", "accountNumber"],
};
```

## 🔌 API Endpoints

### User Notifications

```
POST /api/v1/notifications/send
GET  /api/v1/notifications/templates
POST /api/v1/notifications/bulk
POST /api/v1/notifications/test
```

### System Notifications (Admin)

```
POST /api/v1/system-notifications/maintenance
POST /api/v1/system-notifications/service-restored
POST /api/v1/system-notifications/admin-action
POST /api/v1/system-notifications/balance-check
GET  /api/v1/system-notifications/balance-thresholds
PUT  /api/v1/system-notifications/balance-thresholds
```

## ⚙️ Configuration

### Balance Monitoring Thresholds

Configure balance alert thresholds per account type:

```typescript
const thresholds = {
  savings: { warning: 100, critical: 25 },
  checking: { warning: 50, critical: 10 },
  business: { warning: 1000, critical: 100 },
  default: { warning: 50, critical: 10 },
};
```

### Notification Channels

Configure which channels are available:

```typescript
const channels = {
  email: true, // Always available
  "in-app": true, // Real-time app notifications
  push: true, // Mobile/web push
  sms: false, // Future implementation
};
```

## 🔄 Automated Services

### Scheduled Balance Monitoring

The system automatically monitors account balances:

- **Initial Check**: Runs 5 minutes after server start
- **Periodic Checks**: Every 6 hours
- **Transaction Triggered**: Immediate check after transactions
- **Configurable Thresholds**: Per account type

### Service Management

```typescript
import { ScheduledServices } from "./services/scheduledServices";

// Start all scheduled services
ScheduledServices.start();

// Stop all scheduled services
ScheduledServices.stop();

// Check service status
const status = ScheduledServices.getStatus();
```

## 🧪 Testing

### Run Comprehensive Tests

```bash
# Run notification system tests
npm run test:notifications

# Or run directly
npx ts-node src/test/notificationSystemTest.ts
```

### Test Coverage

- ✅ All notification templates
- ✅ Multi-channel delivery
- ✅ Template variable processing
- ✅ Balance monitoring alerts
- ✅ Bulk notifications
- ✅ Error handling
- ✅ API endpoints
- ✅ Scheduled services

## 📈 Integration Examples

### Transaction Processing Integration

```typescript
// In transaction controller
import { NotificationService } from "../services/notificationService";
import { BalanceMonitoringService } from "../services/balanceMonitoringService";

// After successful transaction
await NotificationService.sendNotification({
  userId: transaction.userId,
  type:
    transaction.type === "credit" ? "transaction_credit" : "transaction_debit",
  channels: ["email", "in-app"],
  data: {
    firstName: user.firstName,
    amount: transaction.amount.toString(),
    currency: transaction.currency,
    accountNumber: account.accountNumber,
    balance: account.balance.toString(),
    description: transaction.description,
    timestamp: transaction.createdAt.toISOString(),
  },
});

// Check balance after transaction
await BalanceMonitoringService.checkAccountBalance(
  account.id,
  account.balance,
  transaction.userId,
  account.accountNumber,
  account.accountType
);
```

### Authentication Integration

```typescript
// In auth controller
await NotificationService.sendNotification({
  userId: user.id,
  type: "login_alert",
  channels: ["email", "in-app"],
  data: {
    firstName: user.firstName,
    loginTime: new Date().toISOString(),
    device: req.headers["user-agent"] || "Unknown device",
    location: "Location not available",
    ipAddress: req.ip || "Unknown IP",
  },
});
```

## 🚀 Getting Started

1. **Install Dependencies**: All notification dependencies are included in the main project

2. **Configure Environment**: Set up email service credentials in `.env`

3. **Start Services**: The notification system starts automatically with the API server

4. **Test Integration**: Use the test script to verify all components

5. **Monitor Logs**: Check server logs for notification delivery status

## 🔐 Security Features

- **Template Sanitization**: All user inputs are sanitized
- **Rate Limiting**: Prevent notification spam
- **Channel Validation**: Verify delivery channels
- **Error Handling**: Graceful failure handling
- **Audit Trail**: Log all notification activities

## 📊 Monitoring & Analytics

- **Delivery Status**: Track notification success/failure rates
- **Channel Performance**: Monitor which channels work best
- **Template Usage**: Analytics on most used templates
- **Balance Alerts**: Track balance monitoring effectiveness
- **System Health**: Monitor scheduled service status

---

## 🆘 Support

For issues or questions about the notification system:

- Check server logs for error details
- Verify email service configuration
- Test individual components using the test script
- Review API endpoint responses for debugging

The notification system is designed to be robust, scalable, and maintainable for all Springwell Bank communication needs.
