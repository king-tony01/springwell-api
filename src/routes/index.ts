import { Router } from "express";
import authRoutes from "./auth";
import accountRoutes from "./accounts";
import transactionRoutes from "./transactions";
import beneficiaryRoutes from "./beneficiaries";
import notificationRoutes from "./notifications";

const router = Router();

// Mount all route modules
router.use("/auth", authRoutes);
router.use("/accounts", accountRoutes);
router.use("/transactions", transactionRoutes);
router.use("/beneficiaries", beneficiaryRoutes);
router.use("/notifications", notificationRoutes);

export default router;
