import { AdminModel } from "./models/Admin";
import { PlatformAccountModel } from "./models/OTP";
import bcrypt from "bcrypt";

interface CreateAdminParams {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  roleName?: string;
}

class AdminSetup {
  constructor() {
    // Models are used statically
  }

  async createSuperAdmin(params: CreateAdminParams): Promise<void> {
    try {
      console.log("🔧 Creating super admin account...");

      // Hash password
      const saltRounds = 10;
      const hashedPassword = await bcrypt.hash(params.password, saltRounds);

      // Create admin - using minimal required fields
      const adminData = {
        email: params.email,
        password: hashedPassword,
        first_name: params.firstName,
        last_name: params.lastName,
        phone_number: "+1234567890", // Default phone
        role_id: 1, // Super admin role ID
        created_by: 0, // System created
      };

      await AdminModel.create(adminData);
      console.log("✅ Super admin created successfully!", {
        email: params.email,
        role: params.roleName || "super_admin",
      });
    } catch (error) {
      console.error("❌ Failed to create super admin:", error);
      throw error;
    }
  }

  async createPlatformAccounts(): Promise<void> {
    try {
      console.log("🔧 Creating platform accounts...");

      const platformAccounts = [
        {
          account_type: "main_vault" as const,
          description: "Springwell Main Platform - Primary funding source",
          initial_balance: 10000000.0,
        },
        {
          account_type: "operational" as const,
          description: "Springwell Reserve Fund - Emergency reserves",
          initial_balance: 5000000.0,
        },
        {
          account_type: "operational" as const,
          description: "Springwell Operations Fund - Daily operations",
          initial_balance: 1000000.0,
        },
      ];

      for (const account of platformAccounts) {
        await PlatformAccountModel.create(account);
        console.log("✅ Platform account created:", {
          type: account.account_type,
          description: account.description,
          balance: account.initial_balance,
        });
      }
    } catch (error) {
      console.error("❌ Failed to create platform accounts:", error);
      throw error;
    }
  }

  async setupCompleteAdminSystem(): Promise<void> {
    try {
      console.log("🚀 Setting up complete admin system...");

      // Create super admin
      await this.createSuperAdmin({
        firstName: "System",
        lastName: "Administrator",
        email: "admin@springwell.com",
        password: "SpringwellAdmin123!@#",
      });

      // Create platform accounts
      await this.createPlatformAccounts();

      console.log("🎉 Admin system setup completed successfully!");
      console.log("\n📋 Admin Login Details:");
      console.log("Email: admin@springwell.com");
      console.log("Password: SpringwellAdmin123!@#");
      console.log("\n🔒 Please change the admin password after first login!");
    } catch (error) {
      console.error("💥 Admin system setup failed:", error);
      throw error;
    }
  }
}

async function setupAdmin() {
  const adminSetup = new AdminSetup();

  try {
    await adminSetup.setupCompleteAdminSystem();
    process.exit(0);
  } catch (error) {
    console.error("Setup failed:", error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  setupAdmin();
}

export { AdminSetup };
export default setupAdmin;
