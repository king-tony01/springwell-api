import { Router } from "express";
import { SystemNotificationController } from "../controllers/systemNotificationController";

const router = Router();

// System-wide notifications
router.post(
  "/maintenance",
  SystemNotificationController.sendMaintenanceNotification
);
router.post(
  "/service-restored",
  SystemNotificationController.sendServiceRestoredNotification
);

// Admin action notifications
router.post(
  "/admin-action",
  SystemNotificationController.sendAdminActionNotification
);
router.post(
  "/account-funded",
  SystemNotificationController.sendAccountFundedNotification
);
router.post(
  "/password-changed",
  SystemNotificationController.sendPasswordChangeNotification
);
router.post("/otp", SystemNotificationController.sendOTPNotification);

// Balance monitoring
router.post("/balance-check", SystemNotificationController.runBalanceCheck);
router.get(
  "/balance-thresholds",
  SystemNotificationController.getBalanceThresholds
);
router.put(
  "/balance-thresholds",
  SystemNotificationController.updateBalanceThresholds
);

export default router;
