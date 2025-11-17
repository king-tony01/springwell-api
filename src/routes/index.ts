import { Router } from "express";
import authRoutes from "./auth";
import accountRoutes from "./accounts";
import transactionRoutes from "./transactions";
import beneficiaryRoutes from "./beneficiaries";
import notificationRoutes from "./notifications";
import adminRoutes from "./admin";
import adminOpsRoutes from "./adminOps";

const router = Router();

// Mount all route modules
router.use("/auth", authRoutes);
router.use("/accounts", accountRoutes);
router.use("/transactions", transactionRoutes);
router.use("/beneficiaries", beneficiaryRoutes);
router.use("/notifications", notificationRoutes);

// Admin routes
router.use("/admin", adminRoutes);
router.use("/admin-ops", adminOpsRoutes);

export default router;
