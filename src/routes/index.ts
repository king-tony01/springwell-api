import { Router } from "express";
import authRoutes from "./auth";
import accountRoutes from "./accounts";
import transactionRoutes from "./transactions";
import beneficiaryRoutes from "./beneficiaries";
import notificationRoutes from "./notifications";
import systemNotificationRoutes from "./systemNotifications";
import adminRoutes from "./admin";
import adminOpsRoutes from "./adminOps";
import emailRoutes from "./email";

const router = Router();

// Mount all route modules
router.use("/auth", authRoutes);
router.use("/accounts", accountRoutes);
router.use("/transactions", transactionRoutes);
router.use("/beneficiaries", beneficiaryRoutes);
router.use("/notifications", notificationRoutes);
router.use("/system-notifications", systemNotificationRoutes);

// Admin routes
router.use("/admin", adminRoutes);
router.use("/admin-ops", adminOpsRoutes);

// Email routes (for testing and management)
router.use("/email", emailRoutes);

export default router;
