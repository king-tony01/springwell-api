import { dbQuery, dbInsert } from "../config/db";
import pool from "../config/database";

export class AccountModel {
  static async create(accountData: CreateAccountDTO): Promise<Account> {
    const accountNumber = `${Math.floor(
      1000000000 + Math.random() * 9000000000
    )}`;
    const initialBalance = accountData.initial_deposit || 0;

    const insertId = await dbInsert(
      `INSERT INTO accounts (
        account_number, user_id, account_type, account_name, balance, currency
      ) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        accountNumber,
        accountData.user_id,
        accountData.account_type,
        accountData.account_name,
        initialBalance,
        accountData.currency || "USD",
      ]
    );

    return this.findById(insertId) as Promise<Account>;
  }

  static async findById(id: number): Promise<Account | null> {
    const rows = await dbQuery<Account>("SELECT * FROM accounts WHERE id = ?", [
      id,
    ]);
    return rows[0] || null;
  }

  static async findByAccountNumber(
    accountNumber: string
  ): Promise<Account | null> {
    const rows = await dbQuery<Account>(
      "SELECT * FROM accounts WHERE account_number = ?",
      [accountNumber]
    );
    return rows[0] || null;
  }

  static async findByUserId(userId: number): Promise<Account[]> {
    const rows = await dbQuery<Account>(
      "SELECT * FROM accounts WHERE user_id = ? ORDER BY is_primary DESC, created_at DESC",
      [userId]
    );
    return rows;
  }

  static async getPrimaryAccount(userId: number): Promise<Account | null> {
    const rows = await dbQuery<Account>(
      "SELECT * FROM accounts WHERE user_id = ? AND is_primary = TRUE LIMIT 1",
      [userId]
    );
    return rows[0] || null;
  }

  static async updateBalance(
    accountId: number,
    newBalance: number
  ): Promise<void> {
    await dbQuery<any>(
      "UPDATE accounts SET balance = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [newBalance, accountId]
    );
  }

  // Atomic balance update for transactions
  static async transferFunds(
    fromAccountId: number,
    toAccountId: number,
    amount: number
  ): Promise<void> {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      // Check source account balance
      const [fromRows] = (await connection.execute(
        "SELECT balance FROM accounts WHERE id = ? FOR UPDATE",
        [fromAccountId]
      )) as [{ balance: number }[], any];

      if (!fromRows[0] || fromRows[0].balance < amount) {
        throw new Error("Insufficient funds");
      }

      // Debit source account
      await connection.execute(
        "UPDATE accounts SET balance = balance - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [amount, fromAccountId]
      );

      // Credit destination account
      await connection.execute(
        "UPDATE accounts SET balance = balance + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [amount, toAccountId]
      );

      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // Withdraw funds (atomic operation)
  static async withdraw(accountId: number, amount: number): Promise<boolean> {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      // Check account balance
      const [rows] = (await connection.execute(
        "SELECT balance FROM accounts WHERE id = ? FOR UPDATE",
        [accountId]
      )) as [{ balance: number }[], any];

      if (!rows[0] || rows[0].balance < amount) {
        await connection.rollback();
        return false;
      }

      // Debit account
      await connection.execute(
        "UPDATE accounts SET balance = balance - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [amount, accountId]
      );

      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  // Deposit funds (atomic operation)
  static async deposit(accountId: number, amount: number): Promise<boolean> {
    const connection = await pool.getConnection();

    try {
      await connection.beginTransaction();

      // Credit account
      await connection.execute(
        "UPDATE accounts SET balance = balance + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [amount, accountId]
      );

      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  static async updateAccountName(
    accountId: number,
    accountName: string
  ): Promise<void> {
    await dbQuery<any>(
      "UPDATE accounts SET account_name = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [accountName, accountId]
    );
  }

  static async getAccountsByType(accountType: string): Promise<Account[]> {
    const rows = await dbQuery<Account>(
      "SELECT * FROM accounts WHERE account_type = ? ORDER BY created_at DESC",
      [accountType]
    );
    return rows;
  }

  static async delete(accountId: number): Promise<void> {
    await dbQuery<any>("DELETE FROM accounts WHERE id = ?", [accountId]);
  }
}
