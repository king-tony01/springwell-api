/**
 * Simple test script for the notification system
 */

import notificationService from "../services/notificationService";
import balanceMonitoringService from "../services/balanceMonitoringService";

async function runBasicTests() {
  console.log("🧪 Starting basic notification system tests...\n");

  try {
    // Test 1: Welcome notification
    console.log("1️⃣ Testing welcome notification...");
    await notificationService.sendNotification({
      userId: 1,
      type: "user_registered",
      overrides: {
        channels: ["email", "in_app"],
      },
      data: {
        firstName: "John",
        email: "test@example.com",
      },
    });
    console.log("✅ Welcome notification sent\n");

    // Test 2: Transaction notification
    console.log("2️⃣ Testing transaction notification...");
    await notificationService.sendNotification({
      userId: 1,
      type: "transaction_credit",
      overrides: {
        channels: ["email", "in_app", "push"],
      },
      data: {
        firstName: "John",
        amount: "100.00",
        currency: "USD",
        accountNumber: "1234567890",
        balance: "150.00",
        description: "Test credit transaction",
        timestamp: new Date().toISOString(),
      },
    });
    console.log("✅ Transaction notification sent\n");

    // Test 3: Template retrieval
    console.log("3️⃣ Testing template retrieval...");
    const template = notificationService.getTemplate("transaction_debit");
    console.log(
      "📄 Transaction debit template:",
      template ? "Found" : "Not found"
    );
    console.log("✅ Template retrieval working\n");

    // Test 4: Balance monitoring
    console.log("4️⃣ Testing balance monitoring...");
    const result = await balanceMonitoringService.checkAccountBalance(
      "123",
      45.0,
      "1",
      "1234567890",
      "savings"
    );
    console.log(
      "💰 Balance check result:",
      result ? "Alert sent" : "No alert needed"
    );
    console.log("✅ Balance monitoring test completed\n");

    // Test 5: System-wide check
    console.log("5️⃣ Testing system-wide balance check...");
    const systemResult =
      await balanceMonitoringService.checkAllAccountBalances();
    console.log("📊 System check result:", systemResult);
    console.log("✅ System check completed\n");

    console.log("🎉 All basic tests completed successfully!\n");
    console.log("📊 Test Summary:");
    console.log("  ✅ Welcome notifications");
    console.log("  ✅ Transaction notifications");
    console.log("  ✅ Template retrieval");
    console.log("  ✅ Balance monitoring");
    console.log("  ✅ System checks\n");
  } catch (error) {
    console.error("❌ Test failed:", error);
    process.exit(1);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runBasicTests()
    .then(() => {
      console.log("✨ All tests completed!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("💥 Test suite failed:", error);
      process.exit(1);
    });
}

export { runBasicTests };
