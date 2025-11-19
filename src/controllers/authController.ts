/// <reference path="../types/user.d.ts" />
/// <reference path="../types/account.d.ts" />

import { Request, Response } from "express";
import bcrypt from "bcrypt";
import { UserModel } from "../models/User";
import emailService from "../services/emailService";
import notificationService from "../services/notificationService";

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      const {
        email,
        password,
        first_name,
        last_name,
        middle_name,
        phone_number,
        date_of_birth,
        gender,
        address,
        city,
        state,
        country,
        postal_code,
        id_type,
        id_number,
        bvn,
      } = req.body;

      // Check if user already exists
      const existingUser = await UserModel.findByEmail(email);
      if (existingUser) {
        res.status(400).json({
          status: "error",
          message: "User with this email already exists",
        });
        return;
      }

      // Hash password
      const password_hash = await bcrypt.hash(password, 12);

      // Create user
      const userData: CreateUserDTO = {
        email,
        password_hash,
        first_name,
        last_name,
        middle_name,
        phone_number,
        date_of_birth: new Date(date_of_birth),
        gender,
        address,
        city,
        state,
        country,
        postal_code,
        id_type,
        id_number,
        bvn,
      };

      const user = await UserModel.create(userData);

      // Send welcome email (async, don't wait)
      emailService.sendWelcomeEmail(user).catch((error) => {
        console.error("Failed to send welcome email:", error);
      });

      // Send welcome notification (async, don't wait)
      notificationService
        .sendNotification({
          userId: user.id,
          type: "user_registered",
          data: {
            first_name: user.first_name,
            user_id: user.user_id,
            email: user.email,
          },
        })
        .catch((error) => {
          console.error("Failed to send welcome notification:", error);
        });

      res.status(201).json({
        status: "success",
        message: "User registered successfully",
        data: {
          user_id: user.user_id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
        },
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;

      // Find user
      const user = await UserModel.findByEmail(email);
      if (!user) {
        res.status(401).json({
          status: "error",
          message: "Invalid credentials",
        });
        return;
      }

      // Check if account is locked
      if (user.locked_until && new Date() < user.locked_until) {
        res.status(423).json({
          status: "error",
          message:
            "Account is temporarily locked due to too many failed login attempts",
        });
        return;
      }

      // Verify password
      const isValid = await bcrypt.compare(password, user.password_hash);
      if (!isValid) {
        await UserModel.updateLoginAttempts(user.id, user.login_attempts + 1);

        if (user.login_attempts >= 4) {
          const lockUntil = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
          await UserModel.lockAccount(user.id, lockUntil);
        }

        res.status(401).json({
          status: "error",
          message: "Invalid credentials",
        });
        return;
      }

      // Reset login attempts and update last login
      await UserModel.updateLoginAttempts(user.id, 0);
      await UserModel.updateLastLogin(user.id);

      // Send login notification email (async, don't wait)
      const loginInfo = {
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.get("User-Agent"),
        timestamp: new Date(),
      };
      emailService
        .sendLoginNotificationEmail(user, loginInfo)
        .catch((error) => {
          console.error("Failed to send login notification:", error);
        });

      // Send login notification (async, don't wait)
      notificationService
        .sendNotification({
          userId: user.id,
          type: "login_success",
          data: {
            timestamp: loginInfo.timestamp.toLocaleString(),
            ip: loginInfo.ipAddress || "Unknown",
            user_agent: loginInfo.userAgent || "Unknown",
          },
        })
        .catch((error) => {
          console.error("Failed to send login notification:", error);
        });

      res.status(200).json({
        status: "success",
        message: "Login successful",
        data: {
          user_id: user.user_id,
          email: user.email,
          first_name: user.first_name,
          last_name: user.last_name,
          account_status: user.account_status,
        },
      });
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async verifyEmail(req: Request, res: Response): Promise<void> {
    try {
      const { user_id } = req.body;

      await UserModel.verifyEmail(user_id);

      res.status(200).json({
        status: "success",
        message: "Email verified successfully",
      });
    } catch (error) {
      console.error("Email verification error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async verifyPhone(req: Request, res: Response): Promise<void> {
    try {
      const { user_id } = req.body;

      await UserModel.verifyPhone(user_id);

      res.status(200).json({
        status: "success",
        message: "Phone verified successfully",
      });
    } catch (error) {
      console.error("Phone verification error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }
}
