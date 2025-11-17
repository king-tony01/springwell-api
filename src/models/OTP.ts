import { dbQuery, dbInsert } from "../config/db";

export class OTPModel {
  static async generateOTP(otpData: CreateOTPDTO): Promise<OTP> {
    // Generate 6-digit OTP
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();

    // Set expiry to 10 minutes from now
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const insertId = await dbInsert(
      `INSERT INTO otps (
        otp_code, user_id, transaction_id, generated_by_admin, 
        purpose, expires_at
      ) VALUES (?, ?, ?, ?, ?, ?)`,
      [
        otpCode,
        otpData.user_id,
        otpData.transaction_id,
        otpData.generated_by_admin,
        otpData.purpose,
        expiresAt,
      ]
    );

    return this.findById(insertId) as Promise<OTP>;
  }

  static async findById(id: number): Promise<OTP | null> {
    const rows = await dbQuery<OTP>("SELECT * FROM otps WHERE id = ?", [id]);
    return rows[0] || null;
  }

  static async findByCode(otpCode: string): Promise<OTP | null> {
    const rows = await dbQuery<OTP>(
      "SELECT * FROM otps WHERE otp_code = ? AND is_used = FALSE AND expires_at > NOW()",
      [otpCode]
    );
    return rows[0] || null;
  }

  static async verifyOTP(
    verifyData: VerifyOTPDTO
  ): Promise<{ valid: boolean; otp?: OTP; message: string }> {
    const otp = await this.findByCode(verifyData.otp_code);

    if (!otp) {
      return { valid: false, message: "Invalid or expired OTP" };
    }

    // Check if OTP matches the user and purpose
    if (
      otp.user_id !== verifyData.user_id ||
      otp.purpose !== verifyData.purpose
    ) {
      return { valid: false, message: "OTP does not match request details" };
    }

    // Check transaction ID if provided
    if (
      verifyData.transaction_id &&
      otp.transaction_id !== verifyData.transaction_id
    ) {
      return { valid: false, message: "OTP does not match transaction" };
    }

    // Mark OTP as used
    await this.markAsUsed(otp.id);

    return { valid: true, otp, message: "OTP verified successfully" };
  }

  static async markAsUsed(otpId: number): Promise<void> {
    await dbQuery<any>(
      "UPDATE otps SET is_used = TRUE, used_at = NOW(), updated_at = NOW() WHERE id = ?",
      [otpId]
    );
  }

  static async getOTPHistory(
    userId: number,
    limit: number = 20
  ): Promise<OTP[]> {
    const rows = await dbQuery<OTP>(
      `SELECT o.*, a.first_name, a.last_name 
       FROM otps o 
       LEFT JOIN admins a ON o.generated_by_admin = a.id
       WHERE o.user_id = ? 
       ORDER BY o.created_at DESC 
       LIMIT ?`,
      [userId, limit]
    );
    return rows;
  }

  static async getActiveOTP(
    userId: number,
    purpose: string,
    transactionId?: number
  ): Promise<OTP | null> {
    let query = `SELECT * FROM otps 
                 WHERE user_id = ? AND purpose = ? AND is_used = FALSE 
                 AND expires_at > NOW()`;
    let params: any[] = [userId, purpose];

    if (transactionId) {
      query += " AND transaction_id = ?";
      params.push(transactionId);
    }

    query += " ORDER BY created_at DESC LIMIT 1";

    const rows = await dbQuery<OTP>(query, params);
    return rows[0] || null;
  }

  static async cleanupExpiredOTPs(): Promise<void> {
    await dbQuery<any>(
      "DELETE FROM otps WHERE expires_at < NOW() AND is_used = FALSE"
    );
  }

  static async getOTPsByAdmin(
    adminId: number,
    limit: number = 50
  ): Promise<OTP[]> {
    const rows = await dbQuery<OTP>(
      `SELECT o.*, u.first_name, u.last_name, u.email 
       FROM otps o 
       LEFT JOIN users u ON o.user_id = u.id
       WHERE o.generated_by_admin = ? 
       ORDER BY o.created_at DESC 
       LIMIT ?`,
      [adminId, limit]
    );
    return rows;
  }
}

export class PlatformAccountModel {
  static async create(
    platformData: CreatePlatformAccountDTO
  ): Promise<PlatformAccount> {
    // First create a regular account
    const accountNumber = `PLT${Math.floor(
      100000000 + Math.random() * 900000000
    )}`;

    const accountInsertId = await dbInsert(
      `INSERT INTO accounts (
        account_number, user_id, account_type, account_name, balance, currency, is_primary
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        accountNumber,
        0, // Platform accounts don't belong to a user
        "platform",
        `Platform ${platformData.account_type} Account`,
        platformData.initial_balance,
        "USD",
        false,
      ]
    );

    // Then create the platform account record
    const insertId = await dbInsert(
      `INSERT INTO platform_accounts (
        account_id, account_type, description
      ) VALUES (?, ?, ?)`,
      [accountInsertId, platformData.account_type, platformData.description]
    );

    return this.findById(insertId) as Promise<PlatformAccount>;
  }

  static async findById(id: number): Promise<PlatformAccount | null> {
    const rows = await dbQuery<PlatformAccount>(
      `SELECT pa.*, a.account_number, a.balance, a.currency 
       FROM platform_accounts pa 
       JOIN accounts a ON pa.account_id = a.id 
       WHERE pa.id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  static async findByAccountId(
    accountId: number
  ): Promise<PlatformAccount | null> {
    const rows = await dbQuery<PlatformAccount>(
      `SELECT pa.*, a.account_number, a.balance, a.currency 
       FROM platform_accounts pa 
       JOIN accounts a ON pa.account_id = a.id 
       WHERE pa.account_id = ?`,
      [accountId]
    );
    return rows[0] || null;
  }

  static async findByType(
    accountType: string
  ): Promise<PlatformAccount | null> {
    const rows = await dbQuery<PlatformAccount>(
      `SELECT pa.*, a.account_number, a.balance, a.currency 
       FROM platform_accounts pa 
       JOIN accounts a ON pa.account_id = a.id 
       WHERE pa.account_type = ? AND pa.is_active = TRUE`,
      [accountType]
    );
    return rows[0] || null;
  }

  static async getAllPlatformAccounts(): Promise<PlatformAccount[]> {
    const rows = await dbQuery<PlatformAccount>(
      `SELECT pa.*, a.account_number, a.balance, a.currency 
       FROM platform_accounts pa 
       JOIN accounts a ON pa.account_id = a.id 
       WHERE pa.is_active = TRUE 
       ORDER BY pa.account_type`
    );
    return rows;
  }

  static async updateStatus(id: number, isActive: boolean): Promise<void> {
    await dbQuery<any>(
      "UPDATE platform_accounts SET is_active = ?, updated_at = NOW() WHERE id = ?",
      [isActive, id]
    );
  }

  static async getMainVaultAccount(): Promise<PlatformAccount | null> {
    return this.findByType("main_vault");
  }
}

export class AdminFundingModel {
  static async create(
    fundingData: CreateAdminFundingDTO
  ): Promise<AdminFunding> {
    const transactionReference = `FUND${Date.now()}${Math.floor(
      Math.random() * 1000
    )}`;

    const insertId = await dbInsert(
      `INSERT INTO admin_fundings (
        admin_id, target_account_id, platform_account_id, amount, 
        currency, purpose, transaction_reference
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        fundingData.admin_id,
        fundingData.target_account_id,
        fundingData.platform_account_id,
        fundingData.amount,
        fundingData.currency || "USD",
        fundingData.purpose,
        transactionReference,
      ]
    );

    return this.findById(insertId) as Promise<AdminFunding>;
  }

  static async findById(id: number): Promise<AdminFunding | null> {
    const rows = await dbQuery<AdminFunding>(
      `SELECT af.*, 
        a.first_name as admin_first_name, a.last_name as admin_last_name,
        ta.account_number as target_account_number,
        pa.account_number as platform_account_number
       FROM admin_fundings af
       JOIN admins a ON af.admin_id = a.id
       JOIN accounts ta ON af.target_account_id = ta.id
       JOIN accounts pa ON af.platform_account_id = pa.id
       WHERE af.id = ?`,
      [id]
    );
    return rows[0] || null;
  }

  static async updateStatus(
    id: number,
    status: "pending" | "completed" | "failed",
    approvedBy?: number
  ): Promise<void> {
    await dbQuery<any>(
      `UPDATE admin_fundings 
       SET status = ?, approved_by = ?, updated_at = NOW() 
       WHERE id = ?`,
      [status, approvedBy, id]
    );
  }

  static async getFundingHistory(
    adminId?: number,
    targetAccountId?: number,
    limit: number = 50
  ): Promise<AdminFunding[]> {
    let query = `SELECT af.*, 
                  a.first_name as admin_first_name, a.last_name as admin_last_name,
                  ta.account_number as target_account_number,
                  pa.account_number as platform_account_number
                 FROM admin_fundings af
                 JOIN admins a ON af.admin_id = a.id
                 JOIN accounts ta ON af.target_account_id = ta.id
                 JOIN accounts pa ON af.platform_account_id = pa.id
                 WHERE 1=1`;

    const params: any[] = [];

    if (adminId) {
      query += " AND af.admin_id = ?";
      params.push(adminId);
    }

    if (targetAccountId) {
      query += " AND af.target_account_id = ?";
      params.push(targetAccountId);
    }

    query += " ORDER BY af.created_at DESC LIMIT ?";
    params.push(limit);

    const rows = await dbQuery<AdminFunding>(query, params);
    return rows;
  }

  static async getPendingFundings(): Promise<AdminFunding[]> {
    const rows = await dbQuery<AdminFunding>(
      `SELECT af.*, 
        a.first_name as admin_first_name, a.last_name as admin_last_name,
        ta.account_number as target_account_number,
        pa.account_number as platform_account_number
       FROM admin_fundings af
       JOIN admins a ON af.admin_id = a.id
       JOIN accounts ta ON af.target_account_id = ta.id
       JOIN accounts pa ON af.platform_account_id = pa.id
       WHERE af.status = 'pending'
       ORDER BY af.created_at ASC`
    );
    return rows;
  }
}
