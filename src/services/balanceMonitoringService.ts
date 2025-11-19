/// <reference path="../types/account.d.ts" />
/// <reference path="../types/user.d.ts" />

import { AccountModel } from "../models/Account";
import { UserModel } from "../models/User";
import notificationService from "./notificationService";

interface BalanceThreshold {
  accountType: string;
  threshold: number;
}

class BalanceMonitoringService {
  private balanceThresholds: BalanceThreshold[] = [
    { accountType: "checking", threshold: 100 },
    { accountType: "savings", threshold: 500 },
    { accountType: "business", threshold: 1000 },
  ];

  /**
   * Check account balance and send low balance alert if needed
   */
  async checkBalanceAndNotify(accountId: number): Promise<void> {
    try {
      const account = await AccountModel.findById(accountId);
      if (!account) {
        console.warn(`Account not found for balance check: ${accountId}`);
        return;
      }

      const threshold = this.getThresholdForAccountType(account.account_type);

      if (account.balance <= threshold) {
        const user = await UserModel.findById(account.user_id);
        if (user) {
          await notificationService.sendNotification({
            userId: user.id,
            type: "low_balance",
            data: {
              balance: account.balance.toString(),
              account_number: account.account_number,
              account_type: account.account_type,
              threshold: threshold.toString(),
              currency: account.currency,
            },
          });

          console.log(
            `🔔 Low balance alert sent for account ${account.account_number}: $${account.balance}`
          );
        }
      }
    } catch (error) {
      console.error(`Error checking balance for account ${accountId}:`, error);
    }
  }

  /**
   * Monitor balance after transaction
   */
  async monitorPostTransactionBalance(
    accountId: number,
    transactionAmount: number,
    transactionType: string
  ): Promise<void> {
    try {
      console.log(
        `🔍 Checking balance after ${transactionType} transaction: $${transactionAmount}`
      );
      await this.checkBalanceAndNotify(accountId);
    } catch (error) {
      console.error(
        `Error monitoring post-transaction balance for account ${accountId}:`,
        error
      );
    }
  }

  /**
   * Bulk check all account balances
   */
  async bulkBalanceCheck(): Promise<{
    checked: number;
    lowBalanceAccounts: number;
    notificationsSent: number;
  }> {
    try {
      console.log("🔍 Mock: Checking all account balances...");

      return {
        checked: 0,
        lowBalanceAccounts: 0,
        notificationsSent: 0,
      };
    } catch (error) {
      console.error("Error performing bulk balance check:", error);
      return { checked: 0, lowBalanceAccounts: 0, notificationsSent: 0 };
    }
  }

  /**
   * Check all account balances (alias for bulkBalanceCheck)
   */
  async checkAllAccountBalances(): Promise<{
    checked: number;
    alertsSent: number;
    errors: any[];
  }> {
    const result = await this.bulkBalanceCheck();
    return {
      checked: result.checked,
      alertsSent: result.notificationsSent,
      errors: [],
    };
  }

  /**
   * Check individual account balance (public method for testing)
   */
  async checkAccountBalance(
    accountId: string,
    balance: number,
    userId: string,
    accountNumber: string,
    accountType: string
  ): Promise<boolean> {
    const numericUserId = parseInt(userId);

    const threshold = this.getThresholdForAccountType(accountType);

    if (balance <= threshold) {
      await notificationService.sendNotification({
        userId: numericUserId,
        type: "low_balance_warning",
        data: {
          firstName: "User",
          accountNumber: accountNumber,
          balance: balance.toString(),
          currency: "USD",
          threshold: threshold.toString(),
        },
      });
      return true;
    }
    return false;
  }

  /**
   * Get threshold for account type
   */
  private getThresholdForAccountType(accountType: string): number {
    const threshold = this.balanceThresholds.find(
      (t) => t.accountType === accountType
    );
    return threshold ? threshold.threshold : 100;
  }

  /**
   * Update balance threshold for account type
   */
  setBalanceThreshold(accountType: string, threshold: number): void {
    const existingIndex = this.balanceThresholds.findIndex(
      (t) => t.accountType === accountType
    );

    if (existingIndex >= 0) {
      this.balanceThresholds[existingIndex].threshold = threshold;
    } else {
      this.balanceThresholds.push({ accountType, threshold });
    }

    console.log(
      `🔄 Updated balance threshold for ${accountType}: $${threshold}`
    );
  }

  /**
   * Get current thresholds
   */
  getBalanceThresholds(): BalanceThreshold[] {
    return [...this.balanceThresholds];
  }

  /**
   * Set thresholds in bulk
   */
  setBalanceThresholds(thresholds: BalanceThreshold[]): void {
    this.balanceThresholds = [...thresholds];
    console.log("🔄 Updated all balance thresholds:", thresholds);
  }
}

// Create singleton instance
const balanceMonitoringService = new BalanceMonitoringService();

export { BalanceMonitoringService };
export default balanceMonitoringService;
