import { Router } from "express";
import { TransactionController } from "../controllers/transactionController";

const router = Router();

// Transaction management routes
router.post("/", TransactionController.createTransaction);
router.get("/:id", TransactionController.getTransactionById);
router.get(
  "/ref/:transaction_id",
  TransactionController.getTransactionByTransactionId
);

// Transaction history and filtering
router.get(
  "/account/:account_id/history",
  TransactionController.getTransactionHistory
);
router.get(
  "/account/:account_id/incoming",
  TransactionController.getIncomingTransactions
);
router.get(
  "/account/:account_id/outgoing",
  TransactionController.getOutgoingTransactions
);
router.get(
  "/user/:user_id/pending",
  TransactionController.getPendingTransactions
);
router.get(
  "/user/:user_id/recent",
  TransactionController.getRecentTransactions
);

// Transaction operations
router.patch("/:id/status", TransactionController.updateTransactionStatus);
router.post("/:id/approve", TransactionController.approveTransaction);
router.post("/:id/reject", TransactionController.rejectTransaction);

export default router;
