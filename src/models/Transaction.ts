import { dbQuery, dbInsert } from "../config/db";

export class TransactionModel {
  static async create(
    transactionData: CreateTransactionDTO
  ): Promise<Transaction> {
    const transactionId = `TXN${Date.now()}${Math.floor(
      Math.random() * 10000
    )}`;
    const transactionFee = this.calculateFee(transactionData.amount);

    const insertId = await dbInsert(
      `INSERT INTO transactions (
        transaction_id, from_account_id, to_account_id, transaction_type,
        amount, currency, description, reference, transaction_fee,
        initiated_by, requires_approval, ip_address, user_agent
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        transactionId,
        transactionData.from_account_id,
        transactionData.to_account_id,
        transactionData.transaction_type,
        transactionData.amount,
        transactionData.currency || "USD",
        transactionData.description,
        transactionData.reference,
        transactionFee,
        transactionData.initiated_by,
        transactionData.requires_approval || false,
        transactionData.ip_address,
        transactionData.user_agent,
      ]
    );

    return this.findById(insertId) as Promise<Transaction>;
  }

  static calculateFee(amount: number): number {
    // Simple fee calculation - 0.1% with minimum of 1.00
    const percentage = amount * 0.001;
    return Math.max(percentage, 1.0);
  }

  static async findById(id: number): Promise<Transaction | null> {
    const rows = await dbQuery<Transaction>(
      "SELECT * FROM transactions WHERE id = ?",
      [id]
    );
    return rows[0] || null;
  }

  static async findByTransactionId(
    transactionId: string
  ): Promise<Transaction | null> {
    const rows = await dbQuery<Transaction>(
      "SELECT * FROM transactions WHERE transaction_id = ?",
      [transactionId]
    );
    return rows[0] || null;
  }

  static async getTransactionHistory(
    accountId: number,
    limit: number = 50,
    offset: number = 0
  ): Promise<Transaction[]> {
    const rows = await dbQuery<Transaction>(
      `SELECT * FROM transactions 
       WHERE from_account_id = ? OR to_account_id = ?
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [accountId, accountId, limit, offset]
    );
    return rows;
  }

  static async getIncomingTransactions(
    accountId: number,
    limit: number = 50,
    offset: number = 0
  ): Promise<Transaction[]> {
    const rows = await dbQuery<Transaction>(
      `SELECT * FROM transactions 
       WHERE to_account_id = ? AND transaction_type IN ('transfer', 'deposit')
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [accountId, limit, offset]
    );
    return rows;
  }

  static async getOutgoingTransactions(
    accountId: number,
    limit: number = 50,
    offset: number = 0
  ): Promise<Transaction[]> {
    const rows = await dbQuery<Transaction>(
      `SELECT * FROM transactions 
       WHERE from_account_id = ? AND transaction_type IN ('transfer', 'withdrawal')
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [accountId, limit, offset]
    );
    return rows;
  }

  static async getPendingTransactions(
    userId: number,
    limit: number = 20
  ): Promise<Transaction[]> {
    const rows = await dbQuery<Transaction>(
      `SELECT t.* FROM transactions t
       JOIN accounts a ON (t.from_account_id = a.id OR t.to_account_id = a.id)
       WHERE a.user_id = ? AND t.status = 'pending'
       ORDER BY t.created_at DESC
       LIMIT ?`,
      [userId, limit]
    );
    return rows;
  }

  static async getTransactionsByDateRange(
    accountId: number,
    startDate: Date,
    endDate: Date
  ): Promise<Transaction[]> {
    const rows = await dbQuery<Transaction>(
      `SELECT * FROM transactions 
       WHERE (from_account_id = ? OR to_account_id = ?)
       AND created_at BETWEEN ? AND ?
       ORDER BY created_at DESC`,
      [accountId, accountId, startDate, endDate]
    );
    return rows;
  }

  static async getTransactionsByType(
    accountId: number,
    transactionType: string
  ): Promise<Transaction[]> {
    const rows = await dbQuery<Transaction>(
      `SELECT * FROM transactions 
       WHERE (from_account_id = ? OR to_account_id = ?)
       AND transaction_type = ?
       ORDER BY created_at DESC`,
      [accountId, accountId, transactionType]
    );
    return rows;
  }

  static async updateStatus(
    transactionId: number,
    status: "pending" | "completed" | "failed" | "cancelled"
  ): Promise<void> {
    await dbQuery<any>(
      "UPDATE transactions SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [status, transactionId]
    );
  }

  static async approveTransaction(
    transactionId: number,
    approvedBy: number
  ): Promise<void> {
    await dbQuery<any>(
      `UPDATE transactions SET 
       status = 'completed', approved_by = ?, approved_at = CURRENT_TIMESTAMP,
       updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [approvedBy, transactionId]
    );
  }

  static async rejectTransaction(
    transactionId: number,
    rejectedBy: number,
    rejectionReason?: string
  ): Promise<void> {
    await dbQuery<any>(
      `UPDATE transactions SET 
       status = 'failed', rejected_by = ?, rejected_at = CURRENT_TIMESTAMP,
       rejection_reason = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [rejectedBy, rejectionReason, transactionId]
    );
  }

  static async getTotalTransactionAmount(
    accountId: number,
    transactionType: string,
    dateFrom?: Date
  ): Promise<number> {
    const dateCondition = dateFrom ? "AND created_at >= ?" : "";
    const params = dateFrom
      ? [accountId, transactionType, dateFrom]
      : [accountId, transactionType];

    const rows = await dbQuery<{ total: number }>(
      `SELECT SUM(amount) as total FROM transactions 
       WHERE from_account_id = ? AND transaction_type = ? AND status = 'completed'
       ${dateCondition}`,
      params
    );
    return parseFloat(String(rows[0]?.total || 0));
  }

  static async getRecentTransactions(
    userId: number,
    limit: number = 10
  ): Promise<Transaction[]> {
    const rows = await dbQuery<Transaction>(
      `SELECT t.* FROM transactions t
       JOIN accounts a ON (t.from_account_id = a.id OR t.to_account_id = a.id)
       WHERE a.user_id = ?
       ORDER BY t.created_at DESC
       LIMIT ?`,
      [userId, limit]
    );
    return rows;
  }
}
