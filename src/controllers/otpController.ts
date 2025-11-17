/// <reference path="../types/otp.d.ts" />

import { Request, Response } from "express";
import {
  OTPModel,
  PlatformAccountModel,
  AdminFundingModel,
} from "../models/OTP";
import { AccountModel } from "../models/Account";

interface AuthenticatedRequest extends Request {
  admin?: any;
}

export class OTPController {
  static async generateOTP(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      const { user_id, transaction_id, purpose } = req.body;

      // Check if there's already an active OTP for this purpose
      const existingOTP = await OTPModel.getActiveOTP(
        user_id,
        purpose,
        transaction_id
      );
      if (existingOTP) {
        res.status(400).json({
          status: "error",
          message: "An active OTP already exists for this purpose",
        });
        return;
      }

      const otpData: CreateOTPDTO = {
        user_id,
        transaction_id,
        purpose,
        generated_by_admin: req.admin.id,
      };

      const otp = await OTPModel.generateOTP(otpData);

      res.status(201).json({
        status: "success",
        message: "OTP generated successfully",
        data: {
          otp_code: otp.otp_code,
          expires_at: otp.expires_at,
          purpose: otp.purpose,
        },
      });
    } catch (error) {
      console.error("Generate OTP error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async verifyOTP(req: Request, res: Response): Promise<void> {
    try {
      const verifyData: VerifyOTPDTO = req.body;

      const result = await OTPModel.verifyOTP(verifyData);

      if (!result.valid) {
        res.status(400).json({
          status: "error",
          message: result.message,
        });
        return;
      }

      res.status(200).json({
        status: "success",
        message: result.message,
        data: {
          otp_id: result.otp?.id,
          verified_at: new Date(),
        },
      });
    } catch (error) {
      console.error("Verify OTP error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getOTPHistory(req: Request, res: Response): Promise<void> {
    try {
      const { user_id } = req.params;
      const { limit = "20" } = req.query;

      const otps = await OTPModel.getOTPHistory(Number(user_id), Number(limit));

      res.status(200).json({
        status: "success",
        data: otps,
      });
    } catch (error) {
      console.error("Get OTP history error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getMyOTPs(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      const { limit = "50" } = req.query;

      const otps = await OTPModel.getOTPsByAdmin(req.admin.id, Number(limit));

      res.status(200).json({
        status: "success",
        data: otps,
      });
    } catch (error) {
      console.error("Get my OTPs error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }
}

export class PlatformController {
  static async createPlatformAccount(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const platformData: CreatePlatformAccountDTO = req.body;

      // Check if platform account of this type already exists
      const existing = await PlatformAccountModel.findByType(
        platformData.account_type
      );
      if (existing) {
        res.status(400).json({
          status: "error",
          message: `Platform account of type '${platformData.account_type}' already exists`,
        });
        return;
      }

      const platformAccount = await PlatformAccountModel.create(platformData);

      res.status(201).json({
        status: "success",
        message: "Platform account created successfully",
        data: platformAccount,
      });
    } catch (error) {
      console.error("Create platform account error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getAllPlatformAccounts(
    _req: Request,
    res: Response
  ): Promise<void> {
    try {
      const accounts = await PlatformAccountModel.getAllPlatformAccounts();

      res.status(200).json({
        status: "success",
        data: accounts,
      });
    } catch (error) {
      console.error("Get platform accounts error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getPlatformAccountById(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { id } = req.params;

      const account = await PlatformAccountModel.findById(Number(id));
      if (!account) {
        res.status(404).json({
          status: "error",
          message: "Platform account not found",
        });
        return;
      }

      res.status(200).json({
        status: "success",
        data: account,
      });
    } catch (error) {
      console.error("Get platform account error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async fundUserAccount(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      const {
        target_account_id,
        platform_account_type = "main_vault",
        amount,
        purpose,
      } = req.body;

      // Get the platform account
      const platformAccount = await PlatformAccountModel.findByType(
        platform_account_type
      );
      if (!platformAccount) {
        res.status(404).json({
          status: "error",
          message: `Platform account of type '${platform_account_type}' not found`,
        });
        return;
      }

      // Check if target account exists
      const targetAccount = await AccountModel.findById(target_account_id);
      if (!targetAccount) {
        res.status(404).json({
          status: "error",
          message: "Target account not found",
        });
        return;
      }

      // Create funding request
      const fundingData: CreateAdminFundingDTO = {
        admin_id: req.admin.id,
        target_account_id,
        platform_account_id: platformAccount.account_id,
        amount,
        purpose,
      };

      const funding = await AdminFundingModel.create(fundingData);

      // Execute the funding (transfer from platform to user account)
      try {
        await AccountModel.transferFunds(
          platformAccount.account_id,
          target_account_id,
          amount
        );

        // Update funding status to completed
        await AdminFundingModel.updateStatus(
          funding.id,
          "completed",
          req.admin.id
        );

        res.status(200).json({
          status: "success",
          message: "Account funded successfully",
          data: {
            funding_id: funding.id,
            transaction_reference: funding.transaction_reference,
            amount,
            target_account: targetAccount.account_number,
          },
        });
      } catch (transferError) {
        // Update funding status to failed
        await AdminFundingModel.updateStatus(funding.id, "failed");
        throw transferError;
      }
    } catch (error) {
      console.error("Fund user account error:", error);

      if (error instanceof Error && error.message === "Insufficient funds") {
        res.status(400).json({
          status: "error",
          message: "Insufficient funds in platform account",
        });
      } else {
        res.status(500).json({
          status: "error",
          message: "Internal server error",
        });
      }
    }
  }

  static async getFundingHistory(req: Request, res: Response): Promise<void> {
    try {
      const { admin_id, target_account_id, limit = "50" } = req.query;

      const history = await AdminFundingModel.getFundingHistory(
        admin_id ? Number(admin_id) : undefined,
        target_account_id ? Number(target_account_id) : undefined,
        Number(limit)
      );

      res.status(200).json({
        status: "success",
        data: history,
      });
    } catch (error) {
      console.error("Get funding history error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getMyFundingHistory(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      const { limit = "50" } = req.query;

      const history = await AdminFundingModel.getFundingHistory(
        req.admin.id,
        undefined,
        Number(limit)
      );

      res.status(200).json({
        status: "success",
        data: history,
      });
    } catch (error) {
      console.error("Get my funding history error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getPendingFundings(_req: Request, res: Response): Promise<void> {
    try {
      const fundings = await AdminFundingModel.getPendingFundings();

      res.status(200).json({
        status: "success",
        data: fundings,
      });
    } catch (error) {
      console.error("Get pending fundings error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }
}
