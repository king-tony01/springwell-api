/// <reference path="../types/account.d.ts" />

import { Request, Response } from "express";
import { AccountModel } from "../models/Account";
import { UserModel } from "../models/User";
import notificationService from "../services/notificationService";

export class AccountController {
  static async createAccount(req: Request, res: Response): Promise<void> {
    try {
      const { user_id, account_type, account_name, initial_deposit, currency } =
        req.body;

      const accountData: CreateAccountDTO = {
        user_id,
        account_type,
        account_name,
        initial_deposit: initial_deposit || 0,
        currency: currency || "USD",
      };

      const account = await AccountModel.create(accountData);

      // Send account creation notification (async, don't wait)
      try {
        const user = await UserModel.findById(user_id);
        if (user) {
          notificationService
            .sendNotification({
              userId: user.id,
              type: "account_created",
              data: {
                account_type: account.account_type,
                account_number: account.account_number,
                initial_deposit: account.balance.toString(),
                currency: account.currency,
              },
            })
            .catch((error) => {
              console.error(
                "Failed to send account creation notification:",
                error
              );
            });
        }
      } catch (error) {
        console.error(
          "Error fetching user for account creation notification:",
          error
        );
      }

      res.status(201).json({
        status: "success",
        message: "Account created successfully",
        data: account,
      });
    } catch (error) {
      console.error("Create account error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getAccountById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const account = await AccountModel.findById(Number(id));
      if (!account) {
        res.status(404).json({
          status: "error",
          message: "Account not found",
        });
        return;
      }

      res.status(200).json({
        status: "success",
        data: account,
      });
    } catch (error) {
      console.error("Get account error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getAccountByNumber(req: Request, res: Response): Promise<void> {
    try {
      const { account_number } = req.params;

      const account = await AccountModel.findByAccountNumber(account_number);
      if (!account) {
        res.status(404).json({
          status: "error",
          message: "Account not found",
        });
        return;
      }

      res.status(200).json({
        status: "success",
        data: account,
      });
    } catch (error) {
      console.error("Get account by number error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getUserAccounts(req: Request, res: Response): Promise<void> {
    try {
      const { user_id } = req.params;

      const accounts = await AccountModel.findByUserId(Number(user_id));

      res.status(200).json({
        status: "success",
        data: accounts,
      });
    } catch (error) {
      console.error("Get user accounts error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getPrimaryAccount(req: Request, res: Response): Promise<void> {
    try {
      const { user_id } = req.params;

      const account = await AccountModel.getPrimaryAccount(Number(user_id));
      if (!account) {
        res.status(404).json({
          status: "error",
          message: "Primary account not found",
        });
        return;
      }

      res.status(200).json({
        status: "success",
        data: account,
      });
    } catch (error) {
      console.error("Get primary account error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async updateBalance(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { balance } = req.body;

      await AccountModel.updateBalance(Number(id), balance);

      res.status(200).json({
        status: "success",
        message: "Account balance updated successfully",
      });
    } catch (error) {
      console.error("Update balance error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async transferFunds(req: Request, res: Response): Promise<void> {
    try {
      const { from_account_id, to_account_id, amount } = req.body;

      await AccountModel.transferFunds(
        Number(from_account_id),
        Number(to_account_id),
        Number(amount)
      );

      res.status(200).json({
        status: "success",
        message: "Transfer completed successfully",
      });
    } catch (error) {
      console.error("Transfer error:", error);

      if (error instanceof Error && error.message === "Insufficient funds") {
        res.status(400).json({
          status: "error",
          message: "Insufficient funds",
        });
      } else {
        res.status(500).json({
          status: "error",
          message: "Internal server error",
        });
      }
    }
  }

  static async withdraw(req: Request, res: Response): Promise<void> {
    try {
      const { account_id, amount } = req.body;

      const success = await AccountModel.withdraw(
        Number(account_id),
        Number(amount)
      );

      if (!success) {
        res.status(400).json({
          status: "error",
          message: "Insufficient funds",
        });
        return;
      }

      res.status(200).json({
        status: "success",
        message: "Withdrawal completed successfully",
      });
    } catch (error) {
      console.error("Withdrawal error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async deposit(req: Request, res: Response): Promise<void> {
    try {
      const { account_id, amount } = req.body;

      await AccountModel.deposit(Number(account_id), Number(amount));

      res.status(200).json({
        status: "success",
        message: "Deposit completed successfully",
      });
    } catch (error) {
      console.error("Deposit error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }
}
