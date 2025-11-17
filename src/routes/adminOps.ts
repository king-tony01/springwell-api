import { Router } from "express";
import {
  OTPController,
  PlatformController,
} from "../controllers/otpController";
import { authenticateAdmin, authorize } from "../middleware/adminAuth";

const router = Router();

// All OTP routes require admin authentication
router.use(authenticateAdmin);

// OTP management routes
router.post(
  "/generate",
  authorize("transactions", "otp"),
  OTPController.generateOTP
);
router.post("/verify", OTPController.verifyOTP); // Any admin can verify OTP
router.get(
  "/user/:user_id/history",
  authorize("transactions", "read"),
  OTPController.getOTPHistory
);
router.get(
  "/my-otps",
  authorize("transactions", "otp"),
  OTPController.getMyOTPs
);

// Platform account management routes
router.post(
  "/platform-accounts",
  authorize("system", "platform_accounts"),
  PlatformController.createPlatformAccount
);
router.get(
  "/platform-accounts",
  authorize("system", "platform_accounts"),
  PlatformController.getAllPlatformAccounts
);
router.get(
  "/platform-accounts/:id",
  authorize("system", "platform_accounts"),
  PlatformController.getPlatformAccountById
);

// Admin funding routes
router.post(
  "/fund-account",
  authorize("accounts", "fund"),
  PlatformController.fundUserAccount
);
router.get(
  "/funding-history",
  authorize("accounts", "read"),
  PlatformController.getFundingHistory
);
router.get(
  "/my-funding-history",
  authorize("accounts", "fund"),
  PlatformController.getMyFundingHistory
);
router.get(
  "/pending-fundings",
  authorize("accounts", "read"),
  PlatformController.getPendingFundings
);

export default router;
