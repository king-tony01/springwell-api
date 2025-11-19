import { dbQuery, dbInsert } from "../config/db";

export class UserModel {
  static async create(userData: CreateUserDTO): Promise<User> {
    const userId = `USR${Date.now()}${Math.floor(Math.random() * 1000)}`;

    const insertId = await dbInsert(
      `INSERT INTO users (
        user_id, email, password_hash, first_name, last_name, middle_name,
        phone_number, date_of_birth, gender, address, city, state, country,
        postal_code, id_type, id_number, bvn
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        userData.email,
        userData.password_hash,
        userData.first_name,
        userData.last_name,
        userData.middle_name,
        userData.phone_number,
        userData.date_of_birth,
        userData.gender,
        userData.address,
        userData.city,
        userData.state,
        userData.country,
        userData.postal_code,
        userData.id_type,
        userData.id_number,
        userData.bvn,
      ]
    );

    return this.findById(insertId) as Promise<User>;
  }

  static async findById(id: number): Promise<User | null> {
    const rows = await dbQuery<User>("SELECT * FROM users WHERE id = ?", [id]);
    return rows[0] || null;
  }

  static async findByUserId(userId: string): Promise<User | null> {
    const rows = await dbQuery<User>("SELECT * FROM users WHERE user_id = ?", [
      userId,
    ]);
    return rows[0] || null;
  }

  static async findByEmail(email: string): Promise<User | null> {
    const rows = await dbQuery<User>("SELECT * FROM users WHERE email = ?", [
      email,
    ]);
    return rows[0] || null;
  }

  static async findAll(): Promise<User[]> {
    const rows = await dbQuery<User>("SELECT * FROM users", []);
    return rows;
  }

  static async findByPhone(phone: string): Promise<User | null> {
    const rows = await dbQuery<User>(
      "SELECT * FROM users WHERE phone_number = ?",
      [phone]
    );
    return rows[0] || null;
  }

  static async updateAccountStatus(
    userId: number,
    status: "pending" | "active" | "suspended" | "closed"
  ): Promise<void> {
    await dbQuery<any>("UPDATE users SET account_status = ? WHERE id = ?", [
      status,
      userId,
    ]);
  }

  static async updatePassword(
    userId: number,
    passwordHash: string
  ): Promise<void> {
    await dbQuery<any>("UPDATE users SET password_hash = ? WHERE id = ?", [
      passwordHash,
      userId,
    ]);
  }

  static async enableTwoFactor(userId: number, secret: string): Promise<void> {
    await dbQuery<any>(
      "UPDATE users SET two_factor_enabled = TRUE, two_factor_secret = ? WHERE id = ?",
      [secret, userId]
    );
  }

  static async disableTwoFactor(userId: number): Promise<void> {
    await dbQuery<any>(
      "UPDATE users SET two_factor_enabled = FALSE, two_factor_secret = NULL WHERE id = ?",
      [userId]
    );
  }

  static async updateProfile(
    userId: number,
    updates: Partial<User>
  ): Promise<void> {
    const allowedFields = [
      "first_name",
      "last_name",
      "phone_number",
      "address",
      "city",
      "state",
      "country",
      "postal_code",
      "profile_picture",
    ];
    const fields = Object.keys(updates).filter((key) =>
      allowedFields.includes(key)
    );

    if (fields.length === 0) return;

    const setClause = fields.map((field) => `${field} = ?`).join(", ");
    const values = [
      ...fields.map((field) => updates[field as keyof User]),
      userId,
    ];

    await dbQuery<any>(`UPDATE users SET ${setClause} WHERE id = ?`, values);
  }

  static async updateLoginAttempts(
    userId: number,
    attempts: number
  ): Promise<void> {
    await dbQuery<any>("UPDATE users SET login_attempts = ? WHERE id = ?", [
      attempts,
      userId,
    ]);
  }

  static async lockAccount(userId: number, lockUntil: Date): Promise<void> {
    await dbQuery<any>("UPDATE users SET locked_until = ? WHERE id = ?", [
      lockUntil,
      userId,
    ]);
  }

  static async updateLastLogin(userId: number): Promise<void> {
    await dbQuery<any>(
      "UPDATE users SET last_login = CURRENT_TIMESTAMP, login_attempts = 0 WHERE id = ?",
      [userId]
    );
  }

  static async verifyEmail(userId: string): Promise<void> {
    await dbQuery<any>("UPDATE users SET email_verified = TRUE WHERE id = ?", [
      userId,
    ]);
  }

  static async verifyPhone(userId: string): Promise<void> {
    await dbQuery<any>("UPDATE users SET phone_verified = TRUE WHERE id = ?", [
      userId,
    ]);
  }

  static async delete(userId: number): Promise<void> {
    await dbQuery<any>("DELETE FROM users WHERE id = ?", [userId]);
  }
}
