import pool, { testConnection } from "../config/database";
import fs from "fs";
import path from "path";

/**
 * Database setup utility for running migrations and initializing the database
 */
export class DatabaseSetup {
  private migrationPath = path.join(__dirname, "../../migrations");

  /**
   * Run a single SQL file
   */
  private async runSQLFile(filePath: string): Promise<void> {
    try {
      const sql = fs.readFileSync(filePath, "utf8");
      const statements = sql
        .split(";")
        .filter((stmt) => stmt.trim().length > 0);

      const connection = await pool.getConnection();

      for (const statement of statements) {
        if (statement.trim()) {
          await connection.execute(statement);
        }
      }

      connection.release();
      console.log(`✅ Executed: ${path.basename(filePath)}`);
    } catch (error) {
      console.error(`❌ Error in ${path.basename(filePath)}:`, error);
      throw error;
    }
  }

  /**
   * Run all migration files in order
   */
  public async runMigrations(): Promise<void> {
    try {
      await testConnection();

      const migrationFiles = fs
        .readdirSync(this.migrationPath)
        .filter((file) => file.endsWith(".sql") && file !== "run_all.sql")
        .sort();

      console.log("🚀 Starting database migrations...");

      for (const file of migrationFiles) {
        const filePath = path.join(this.migrationPath, file);
        await this.runSQLFile(filePath);
      }

      console.log("✅ All migrations completed successfully!");
    } catch (error) {
      console.error("❌ Migration failed:", error);
      throw error;
    }
  }

  /**
   * Create the initial platform admin account
   */
  public async createInitialAdmin(): Promise<void> {
    try {
      const connection = await pool.getConnection();

      // Create super admin role if not exists
      await connection.execute(`
        INSERT IGNORE INTO roles (name, description) 
        VALUES ('super_admin', 'Super Administrator with all permissions')
      `);

      // Create all permissions
      const permissions = [
        "user_management",
        "account_management",
        "transaction_management",
        "admin_management",
        "role_management",
        "otp_management",
        "platform_funding",
        "audit_access",
        "system_config",
      ];

      for (const permission of permissions) {
        await connection.execute(
          `
          INSERT IGNORE INTO permissions (name, description) 
          VALUES (?, ?)
        `,
          [permission, `Permission for ${permission.replace("_", " ")}`]
        );
      }

      // Assign all permissions to super admin role
      const [roleResult] = (await connection.execute(
        'SELECT id FROM roles WHERE name = "super_admin"'
      )) as any[];

      const [permissionResults] = (await connection.execute(
        "SELECT id FROM permissions"
      )) as any[];

      const roleId = roleResult[0]?.id;

      for (const perm of permissionResults) {
        await connection.execute(
          `
          INSERT IGNORE INTO role_permissions (role_id, permission_id) 
          VALUES (?, ?)
        `,
          [roleId, perm.id]
        );
      }

      connection.release();
      console.log("✅ Initial admin setup completed!");
    } catch (error) {
      console.error("❌ Initial admin setup failed:", error);
      throw error;
    }
  }

  /**
   * Create platform account for funding operations
   */
  public async createPlatformAccount(): Promise<void> {
    try {
      const connection = await pool.getConnection();

      // Create platform account
      await connection.execute(`
        INSERT IGNORE INTO platform_accounts (account_name, account_number, balance, currency, is_active) 
        VALUES ('Springwell Platform Account', 'PLT-001-MAIN', 1000000.00, 'USD', true)
      `);

      connection.release();
      console.log("✅ Platform account created successfully!");
    } catch (error) {
      console.error("❌ Platform account creation failed:", error);
      throw error;
    }
  }

  /**
   * Complete database initialization
   */
  public async initializeDatabase(): Promise<void> {
    try {
      await this.runMigrations();
      await this.createInitialAdmin();
      await this.createPlatformAccount();
      console.log("🎉 Database initialization completed successfully!");
    } catch (error) {
      console.error("💥 Database initialization failed:", error);
      throw error;
    }
  }
}

export default DatabaseSetup;
