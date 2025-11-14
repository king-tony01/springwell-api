import { Router } from "express";
import { AccountController } from "../controllers/accountController";

const router = Router();

// Account management routes
router.post("/", AccountController.createAccount);
router.get("/:id", AccountController.getAccountById);
router.get("/number/:account_number", AccountController.getAccountByNumber);
router.get("/user/:user_id", AccountController.getUserAccounts);
router.get("/user/:user_id/primary", AccountController.getPrimaryAccount);

// Account operations
router.patch("/:id/balance", AccountController.updateBalance);
router.post("/transfer", AccountController.transferFunds);
router.post("/withdraw", AccountController.withdraw);
router.post("/deposit", AccountController.deposit);

export default router;
