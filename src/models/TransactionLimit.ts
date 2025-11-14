import { dbQuery, dbInsert } from '../config/db';

export class TransactionLimitModel {
  static async create(limitData: CreateTransactionLimitDTO): Promise<TransactionLimit> {
    const insertId = await dbInsert(
      `INSERT INTO transaction_limits (
        user_id, account_id, daily_transfer_limit, daily_withdrawal_limit,
        single_transaction_limit
      ) VALUES (?, ?, ?, ?, ?)`,
      [
        limitData.user_id,
        limitData.account_id,
        limitData.daily_transfer_limit,
        limitData.daily_withdrawal_limit,
        limitData.single_transaction_limit,
      ]
    );

    return this.findById(insertId) as Promise<TransactionLimit>;
  }

  static async findById(id: number): Promise<TransactionLimit | null> {
    const rows = await dbQuery<TransactionLimit>(
      'SELECT * FROM transaction_limits WHERE id = ?',
      [id]
    );
    return rows[0] || null;
  }

  static async findByUserIdAndAccountId(
    userId: number,
    accountId: number
  ): Promise<TransactionLimit | null> {
    const rows = await dbQuery<TransactionLimit>(
      'SELECT * FROM transaction_limits WHERE user_id = ? AND account_id = ?',
      [userId, accountId]
    );
    return rows[0] || null;
  }

  static async findByUserId(userId: number): Promise<TransactionLimit[]> {
    const rows = await dbQuery<TransactionLimit>(
      'SELECT * FROM transaction_limits WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return rows;
  }

  static async updateLimits(
    id: number,
    updates: Partial<TransactionLimit>
  ): Promise<void> {
    const allowedFields = [
      'daily_transfer_limit',
      'daily_withdrawal_limit', 
      'single_transaction_limit'
    ];
    
    const fields = Object.keys(updates).filter(key => 
      allowedFields.includes(key)
    );

    if (fields.length === 0) return;

    const setClause = fields.map(field => `${field} = ?`).join(', ');
    const values = [
      ...fields.map(field => updates[field as keyof TransactionLimit]),
      id
    ];

    await dbQuery<any>(
      `UPDATE transaction_limits SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      values
    );
  }

  static async delete(id: number): Promise<void> {
    await dbQuery<any>('DELETE FROM transaction_limits WHERE id = ?', [id]);
  }

  // Helper methods for checking limits
  static async checkDailyTransferLimit(
    userId: number,
    accountId: number,
    amount: number
  ): Promise<{ allowed: boolean; remainingLimit: number }> {
    const limit = await this.findByUserIdAndAccountId(userId, accountId);
    if (!limit) {
      return { allowed: true, remainingLimit: Infinity };
    }

    // This would need to be implemented with actual transaction checking
    // For now, return basic limit check
    const allowed = amount <= limit.daily_transfer_limit;
    const remainingLimit = limit.daily_transfer_limit - amount;

    return { allowed, remainingLimit: Math.max(0, remainingLimit) };
  }

  static async checkDailyWithdrawalLimit(
    userId: number,
    accountId: number,
    amount: number
  ): Promise<{ allowed: boolean; remainingLimit: number }> {
    const limit = await this.findByUserIdAndAccountId(userId, accountId);
    if (!limit) {
      return { allowed: true, remainingLimit: Infinity };
    }

    const allowed = amount <= limit.daily_withdrawal_limit;
    const remainingLimit = limit.daily_withdrawal_limit - amount;

    return { allowed, remainingLimit: Math.max(0, remainingLimit) };
  }

  static async checkSingleTransactionLimit(
    userId: number,
    accountId: number,
    amount: number
  ): Promise<{ allowed: boolean; remainingLimit: number }> {
    const limit = await this.findByUserIdAndAccountId(userId, accountId);
    if (!limit) {
      return { allowed: true, remainingLimit: Infinity };
    }

    const allowed = amount <= limit.single_transaction_limit;
    const remainingLimit = limit.single_transaction_limit;

    return { allowed, remainingLimit };
  }
}