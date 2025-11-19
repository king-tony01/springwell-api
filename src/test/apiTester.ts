import axios from "axios";

const API_BASE = "http://localhost:3000/api";

class APITester {
  private authToken: string = "";
  private adminToken: string = "";
  private userId: string = "";
  private accountId: string = "";

  async testUserRegistration() {
    console.log("🧪 Testing User Registration...");
    try {
      const response = await axios.post(`${API_BASE}/auth/register`, {
        firstName: "John",
        lastName: "Doe",
        email: "john.doe@test.com",
        phoneNumber: "+1234567890",
        password: "Test123!@#",
        dateOfBirth: "1990-01-01",
      });

      this.userId = (response.data as any).user.id;
      console.log("✅ User registration successful");
      return response.data;
    } catch (error: any) {
      console.error(
        "❌ User registration failed:",
        error.response?.data || error.message
      );
      throw error;
    }
  }

  async testUserLogin() {
    console.log("🧪 Testing User Login...");
    try {
      const response = await axios.post(`${API_BASE}/auth/login`, {
        email: "john.doe@test.com",
        password: "Test123!@#",
      });

      this.authToken = (response.data as any).token;
      console.log("✅ User login successful");
      return response.data;
    } catch (error: any) {
      console.error(
        "❌ User login failed:",
        error.response?.data || error.message
      );
      throw error;
    }
  }

  async testAccountCreation() {
    console.log("🧪 Testing Account Creation...");
    try {
      const response = await axios.post(
        `${API_BASE}/accounts`,
        {
          accountType: "savings",
          initialDeposit: 1000,
        },
        {
          headers: { Authorization: `Bearer ${this.authToken}` },
        }
      );

      this.accountId = (response.data as any).account.id;
      console.log("✅ Account creation successful");
      return response.data;
    } catch (error: any) {
      console.error(
        "❌ Account creation failed:",
        error.response?.data || error.message
      );
      throw error;
    }
  }

  async testAdminLogin() {
    console.log("🧪 Testing Admin Login...");
    try {
      // First create an admin user (this would normally be done through setup)
      const response = await axios.post(`${API_BASE}/admin/login`, {
        email: "admin@springwell.com",
        password: "Admin123!@#",
      });

      this.adminToken = (response.data as any).token;
      console.log("✅ Admin login successful");
      return response.data;
    } catch (error: any) {
      console.error(
        "❌ Admin login failed:",
        error.response?.data || error.message
      );
      // This might fail if admin doesn't exist yet
      console.log(
        "ℹ️  Admin login failed - this is expected if admin user hasn't been created yet"
      );
      return null;
    }
  }

  async testOTPGeneration() {
    console.log("🧪 Testing OTP Generation...");
    try {
      const response = await axios.post(
        `${API_BASE}/admin-ops/generate-otp`,
        {
          userId: this.userId,
          purpose: "transaction_approval",
        },
        {
          headers: { Authorization: `Bearer ${this.adminToken}` },
        }
      );

      console.log("✅ OTP generation successful");
      return response.data;
    } catch (error: any) {
      console.error(
        "❌ OTP generation failed:",
        error.response?.data || error.message
      );
      console.log(
        "ℹ️  OTP generation failed - this is expected without admin authentication"
      );
      return null;
    }
  }

  async testTransactionWithOTP() {
    console.log("🧪 Testing Transaction with OTP...");
    try {
      // This would require a valid OTP from admin
      const response = await axios.post(
        `${API_BASE}/transactions`,
        {
          type: "withdrawal",
          amount: 100,
          accountId: this.accountId,
          description: "Test withdrawal",
          otpCode: "123456", // This would be a real OTP in production
        },
        {
          headers: { Authorization: `Bearer ${this.authToken}` },
        }
      );

      console.log("✅ Transaction with OTP successful");
      return response.data;
    } catch (error: any) {
      console.error(
        "❌ Transaction failed:",
        error.response?.data || error.message
      );
      console.log(
        "ℹ️  Transaction failed - this is expected without valid OTP"
      );
      return null;
    }
  }

  async testGetUserAccounts() {
    console.log("🧪 Testing Get User Accounts...");
    try {
      const response = await axios.get(`${API_BASE}/accounts`, {
        headers: { Authorization: `Bearer ${this.authToken}` },
      });

      console.log("✅ Get accounts successful");
      return response.data;
    } catch (error: any) {
      console.error(
        "❌ Get accounts failed:",
        error.response?.data || error.message
      );
      throw error;
    }
  }

  async testEmailService() {
    console.log("🧪 Testing Email Service Configuration...");
    try {
      const response = await axios.get(`${API_BASE}/email/test`);
      console.log("✅ Email service test successful:", response.data);
      return response.data;
    } catch (error: any) {
      console.error(
        "❌ Email service test failed:",
        error.response?.data || error.message
      );
      console.log(
        "ℹ️  Email service may not be configured - this is expected in development"
      );
      return null;
    }
  }

  async testEmailConfig() {
    console.log("🧪 Testing Email Configuration Status...");
    try {
      const response = await axios.get(`${API_BASE}/email/config`);
      console.log("✅ Email configuration check successful");
      console.log("📧 Email Config:", response.data);
      return response.data;
    } catch (error: any) {
      console.error(
        "❌ Email config check failed:",
        error.response?.data || error.message
      );
      return null;
    }
  }

  async testWelcomeEmail() {
    console.log("🧪 Testing Welcome Email...");
    try {
      const response = await axios.post(`${API_BASE}/email/test/welcome`, {
        user_id: this.userId,
      });
      console.log("✅ Welcome email test successful");
      return response.data;
    } catch (error: any) {
      console.error(
        "❌ Welcome email test failed:",
        error.response?.data || error.message
      );
      console.log(
        "ℹ️  Welcome email failed - this is expected without email configuration"
      );
      return null;
    }
  }

  async runAllTests() {
    console.log("🚀 Starting Springwell Bank API Tests...\n");

    try {
      await this.testUserRegistration();
      await new Promise((resolve) => setTimeout(resolve, 1000));

      await this.testUserLogin();
      await new Promise((resolve) => setTimeout(resolve, 1000));

      await this.testAccountCreation();
      await new Promise((resolve) => setTimeout(resolve, 1000));

      await this.testGetUserAccounts();
      await new Promise((resolve) => setTimeout(resolve, 1000));

      await this.testAdminLogin();
      await new Promise((resolve) => setTimeout(resolve, 1000));

      if (this.adminToken) {
        await this.testOTPGeneration();
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      await this.testTransactionWithOTP();

      // Test email functionality
      console.log("\n📧 Testing Email Functionality...");
      await this.testEmailConfig();
      await new Promise((resolve) => setTimeout(resolve, 1000));

      await this.testEmailService();
      await new Promise((resolve) => setTimeout(resolve, 1000));

      if (this.userId) {
        await this.testWelcomeEmail();
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      console.log("\n🎉 API Testing completed!");
    } catch (error) {
      console.error("\n💥 API Testing failed:", error);
    }
  }
}

// Run tests if called directly
if (require.main === module) {
  const tester = new APITester();
  tester.runAllTests();
}

export default APITester;
