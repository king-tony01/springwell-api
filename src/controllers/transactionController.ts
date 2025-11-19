/// <reference path="../types/transaction.d.ts" />
/// <reference path="../types/otp.d.ts" />

import { Request, Response } from "express";
import { TransactionModel } from "../models/Transaction";
import { OTPModel } from "../models/OTP";
import { UserModel } from "../models/User";
import emailService from "../services/emailService";
import notificationService from "../services/notificationService";
import balanceMonitoringService from "../services/balanceMonitoringService";

export class TransactionController {
  static async createTransaction(req: Request, res: Response): Promise<void> {
    try {
      const transactionData: CreateTransactionDTO = req.body;
      const { otp_code } = req.body;

      // For transaction types that require OTP verification
      if (
        ["transfer", "withdrawal"].includes(transactionData.transaction_type)
      ) {
        if (!otp_code) {
          res.status(400).json({
            status: "error",
            message: "OTP is required for this transaction type",
          });
          return;
        }

        // Verify OTP
        const otpResult = await OTPModel.verifyOTP({
          otp_code,
          user_id: transactionData.initiated_by,
          purpose: "transaction_approval",
        });

        if (!otpResult.valid) {
          res.status(400).json({
            status: "error",
            message: otpResult.message,
          });
          return;
        }
      }

      const transaction = await TransactionModel.create(transactionData);

      // Send transaction email notification (async, don't wait)
      try {
        const user = await UserModel.findById(transactionData.initiated_by);
        if (user) {
          emailService
            .sendTransactionEmail(user, transaction)
            .catch((error) => {
              console.error("Failed to send transaction email:", error);
            });

          // Send transaction notification
          const notificationType =
            transaction.amount > 10000
              ? "large_transaction"
              : "transaction_created";
          notificationService
            .sendNotification({
              userId: user.id,
              type: notificationType,
              data: {
                transaction_id: transaction.transaction_id,
                transaction_type: transaction.transaction_type,
                amount: transaction.amount.toString(),
                currency: transaction.currency,
                description: transaction.description,
              },
            })
            .catch((error) => {
              console.error("Failed to send transaction notification:", error);
            });

          // Monitor balance after transaction for low balance alerts
          if (transaction.from_account_id) {
            balanceMonitoringService
              .monitorPostTransactionBalance(
                transaction.from_account_id,
                transaction.amount,
                transaction.transaction_type
              )
              .catch((error: any) => {
                console.error(
                  "Failed to monitor post-transaction balance:",
                  error
                );
              });
          }
        }
      } catch (error) {
        console.error("Error fetching user for transaction email:", error);
      }

      res.status(201).json({
        status: "success",
        message: "Transaction created successfully",
        data: transaction,
      });
    } catch (error) {
      console.error("Create transaction error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getTransactionById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const transaction = await TransactionModel.findById(Number(id));
      if (!transaction) {
        res.status(404).json({
          status: "error",
          message: "Transaction not found",
        });
        return;
      }

      res.status(200).json({
        status: "success",
        data: transaction,
      });
    } catch (error) {
      console.error("Get transaction error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getTransactionByTransactionId(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { transaction_id } = req.params;

      const transaction = await TransactionModel.findByTransactionId(
        transaction_id
      );
      if (!transaction) {
        res.status(404).json({
          status: "error",
          message: "Transaction not found",
        });
        return;
      }

      res.status(200).json({
        status: "success",
        data: transaction,
      });
    } catch (error) {
      console.error("Get transaction by ID error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getTransactionHistory(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { account_id } = req.params;
      const { limit = "50", offset = "0" } = req.query;

      const transactions = await TransactionModel.getTransactionHistory(
        Number(account_id),
        Number(limit),
        Number(offset)
      );

      res.status(200).json({
        status: "success",
        data: transactions,
      });
    } catch (error) {
      console.error("Get transaction history error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getIncomingTransactions(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { account_id } = req.params;
      const { limit = "50", offset = "0" } = req.query;

      const transactions = await TransactionModel.getIncomingTransactions(
        Number(account_id),
        Number(limit),
        Number(offset)
      );

      res.status(200).json({
        status: "success",
        data: transactions,
      });
    } catch (error) {
      console.error("Get incoming transactions error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getOutgoingTransactions(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { account_id } = req.params;
      const { limit = "50", offset = "0" } = req.query;

      const transactions = await TransactionModel.getOutgoingTransactions(
        Number(account_id),
        Number(limit),
        Number(offset)
      );

      res.status(200).json({
        status: "success",
        data: transactions,
      });
    } catch (error) {
      console.error("Get outgoing transactions error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getPendingTransactions(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { user_id } = req.params;
      const { limit = "20" } = req.query;

      const transactions = await TransactionModel.getPendingTransactions(
        Number(user_id),
        Number(limit)
      );

      res.status(200).json({
        status: "success",
        data: transactions,
      });
    } catch (error) {
      console.error("Get pending transactions error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getRecentTransactions(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { user_id } = req.params;
      const { limit = "10" } = req.query;

      const transactions = await TransactionModel.getRecentTransactions(
        Number(user_id),
        Number(limit)
      );

      res.status(200).json({
        status: "success",
        data: transactions,
      });
    } catch (error) {
      console.error("Get recent transactions error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async updateTransactionStatus(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      // Get transaction details before updating
      const transaction = await TransactionModel.findById(Number(id));
      if (!transaction) {
        res.status(404).json({
          status: "error",
          message: "Transaction not found",
        });
        return;
      }

      await TransactionModel.updateStatus(Number(id), status);

      // Send email notification for status change
      try {
        const user = await UserModel.findById(transaction.initiated_by);
        if (user) {
          const updatedTransaction = { ...transaction, status };
          emailService
            .sendTransactionEmail(user, updatedTransaction)
            .catch((error) => {
              console.error("Failed to send transaction status email:", error);
            });

          // Send status update notification
          const notificationType =
            status === "completed"
              ? "transaction_completed"
              : status === "failed"
              ? "transaction_failed"
              : "transaction_created"; // fallback

          notificationService
            .sendNotification({
              userId: user.id,
              type: notificationType,
              data: {
                transaction_id: transaction.transaction_id,
                transaction_type: transaction.transaction_type,
                amount: transaction.amount.toString(),
                currency: transaction.currency,
                status: status,
                reason: transaction.failure_reason || undefined,
              },
            })
            .catch((error) => {
              console.error(
                "Failed to send transaction status notification:",
                error
              );
            });
        }
      } catch (error) {
        console.error(
          "Error fetching user for transaction status email:",
          error
        );
      }

      res.status(200).json({
        status: "success",
        message: "Transaction status updated successfully",
      });
    } catch (error) {
      console.error("Update transaction status error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async approveTransaction(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { approved_by } = req.body;

      await TransactionModel.approveTransaction(
        Number(id),
        Number(approved_by)
      );

      res.status(200).json({
        status: "success",
        message: "Transaction approved successfully",
      });
    } catch (error) {
      console.error("Approve transaction error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async rejectTransaction(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { rejected_by, rejection_reason } = req.body;

      await TransactionModel.rejectTransaction(
        Number(id),
        Number(rejected_by),
        rejection_reason
      );

      res.status(200).json({
        status: "success",
        message: "Transaction rejected successfully",
      });
    } catch (error) {
      console.error("Reject transaction error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }
}
