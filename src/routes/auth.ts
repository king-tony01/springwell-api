import { Router } from "express";
import { AuthController } from "../controllers/authController";

const router = Router();

// Authentication routes
router.post("/register", AuthController.register);
router.post("/login", AuthController.login);
router.post("/verify-email", AuthController.verifyEmail);
router.post("/verify-phone", AuthController.verifyPhone);

export default router;
