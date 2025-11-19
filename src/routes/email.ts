import { Router } from "express";
import { EmailController } from "../controllers/emailController";

const router = Router();

// Email service testing routes
router.get("/test", EmailController.testEmailService);
router.get("/config", EmailController.getEmailConfig);

// Test email sending routes
router.post("/test/welcome", EmailController.sendTestWelcomeEmail);
router.post("/test/transaction", EmailController.sendTestTransactionEmail);
router.post("/test/login", EmailController.sendTestLoginNotification);

export default router;
