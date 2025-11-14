import { dbQuery, dbInsert } from "../config/db";

export class BeneficiaryModel {
  static async create(
    beneficiaryData: CreateBeneficiaryDTO
  ): Promise<Beneficiary> {
    const insertId = await dbInsert(
      `INSERT INTO beneficiaries (
        user_id, beneficiary_account_number, beneficiary_name, beneficiary_bank,
        nickname, is_favorite
      ) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        beneficiaryData.user_id,
        beneficiaryData.beneficiary_account_number,
        beneficiaryData.beneficiary_name,
        beneficiaryData.beneficiary_bank,
        beneficiaryData.nickname,
        false, // Default is_favorite to false
      ]
    );

    return this.findById(insertId) as Promise<Beneficiary>;
  }

  static async findById(id: number): Promise<Beneficiary | null> {
    const rows = await dbQuery<Beneficiary>(
      "SELECT * FROM beneficiaries WHERE id = ?",
      [id]
    );
    return rows[0] || null;
  }

  static async findByUserId(userId: number): Promise<Beneficiary[]> {
    const rows = await dbQuery<Beneficiary>(
      "SELECT * FROM beneficiaries WHERE user_id = ? ORDER BY is_favorite DESC, beneficiary_name ASC",
      [userId]
    );
    return rows;
  }

  static async findByAccountNumber(
    userId: number,
    accountNumber: string
  ): Promise<Beneficiary | null> {
    const rows = await dbQuery<Beneficiary>(
      "SELECT * FROM beneficiaries WHERE user_id = ? AND beneficiary_account_number = ?",
      [userId, accountNumber]
    );
    return rows[0] || null;
  }

  static async getFavorites(userId: number): Promise<Beneficiary[]> {
    const rows = await dbQuery<Beneficiary>(
      "SELECT * FROM beneficiaries WHERE user_id = ? AND is_favorite = TRUE ORDER BY beneficiary_name ASC",
      [userId]
    );
    return rows;
  }

  static async updateFavoriteStatus(
    id: number,
    isFavorite: boolean
  ): Promise<void> {
    await dbQuery<any>(
      "UPDATE beneficiaries SET is_favorite = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [isFavorite, id]
    );
  }

  static async updateNickname(id: number, nickname: string): Promise<void> {
    await dbQuery<any>(
      "UPDATE beneficiaries SET nickname = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [nickname, id]
    );
  }

  static async delete(id: number): Promise<void> {
    await dbQuery<any>("DELETE FROM beneficiaries WHERE id = ?", [id]);
  }

  static async searchByName(
    userId: number,
    searchTerm: string
  ): Promise<Beneficiary[]> {
    const rows = await dbQuery<Beneficiary>(
      `SELECT * FROM beneficiaries 
       WHERE user_id = ? AND (beneficiary_name LIKE ? OR nickname LIKE ?)
       ORDER BY is_favorite DESC, beneficiary_name ASC`,
      [userId, `%${searchTerm}%`, `%${searchTerm}%`]
    );
    return rows;
  }

  static async getBankBeneficiaries(
    userId: number,
    bankCode: string
  ): Promise<Beneficiary[]> {
    const rows = await dbQuery<Beneficiary>(
      "SELECT * FROM beneficiaries WHERE user_id = ? AND beneficiary_bank = ? ORDER BY beneficiary_name ASC",
      [userId, bankCode]
    );
    return rows;
  }

  static async exists(
    userId: number,
    accountNumber: string,
    bankCode: string
  ): Promise<boolean> {
    const rows = await dbQuery<any>(
      "SELECT COUNT(*) as count FROM beneficiaries WHERE user_id = ? AND beneficiary_account_number = ? AND beneficiary_bank = ?",
      [userId, accountNumber, bankCode]
    );
    return rows[0]?.count > 0;
  }
}
