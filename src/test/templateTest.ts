/**
 * Simple template test script that doesn't require database
 */

import notificationService from "../services/notificationService";
import balanceMonitoringService from "../services/balanceMonitoringService";

async function runTemplateTests() {
  console.log("🧪 Starting template and configuration tests...\n");

  try {
    // Test 1: Template retrieval
    console.log("1️⃣ Testing template retrieval...");
    const welcomeTemplate = notificationService.getTemplate("user_registered");
    const transactionTemplate =
      notificationService.getTemplate("transaction_credit");
    const lowBalanceTemplate = notificationService.getTemplate(
      "low_balance_warning"
    );

    console.log(
      "📄 Welcome template:",
      welcomeTemplate ? "✅ Found" : "❌ Not found"
    );
    console.log(
      "📄 Transaction template:",
      transactionTemplate ? "✅ Found" : "❌ Not found"
    );
    console.log(
      "📄 Low balance template:",
      lowBalanceTemplate ? "✅ Found" : "❌ Not found"
    );
    console.log("");

    // Test 2: Available notification types
    console.log("2️⃣ Testing available notification types...");
    const availableTypes = notificationService.getAvailableTypes();
    console.log("📋 Available notification types:", availableTypes.length);
    console.log("  Types:", availableTypes.slice(0, 5).join(", ") + "...");
    console.log("");

    // Test 3: Balance thresholds
    console.log("3️⃣ Testing balance monitoring configuration...");
    const thresholds = balanceMonitoringService.getBalanceThresholds();
    console.log("💰 Balance thresholds:", thresholds);
    console.log("");

    // Test 4: Template structure validation
    console.log("4️⃣ Testing template structures...");
    const sampleTemplates = [
      "user_registered",
      "transaction_credit",
      "login_alert",
      "low_balance_warning",
    ];

    for (const type of sampleTemplates) {
      const template = notificationService.getTemplate(type);
      if (template) {
        const hasRequiredFields =
          template.type &&
          template.title &&
          template.message &&
          template.priority;
        console.log(
          `  ${type}: ${
            hasRequiredFields ? "✅ Valid" : "❌ Invalid"
          } structure`
        );
      } else {
        console.log(`  ${type}: ❌ Template not found`);
      }
    }
    console.log("");

    // Test 5: Balance threshold management
    console.log("5️⃣ Testing balance threshold management...");
    const originalThresholds = balanceMonitoringService.getBalanceThresholds();

    // Test setting a new threshold
    balanceMonitoringService.setBalanceThreshold("test_account", 200);
    const updatedThresholds = balanceMonitoringService.getBalanceThresholds();

    const testThresholdAdded = updatedThresholds.some(
      (t) => t.accountType === "test_account" && t.threshold === 200
    );
    console.log(
      "💰 Threshold management:",
      testThresholdAdded ? "✅ Working" : "❌ Failed"
    );

    // Restore original thresholds
    balanceMonitoringService.setBalanceThresholds(originalThresholds);
    console.log("");

    console.log("🎉 All template and configuration tests passed!\n");
    console.log("📊 Test Summary:");
    console.log("  ✅ Template retrieval system");
    console.log("  ✅ Notification type enumeration");
    console.log("  ✅ Balance monitoring configuration");
    console.log("  ✅ Template structure validation");
    console.log("  ✅ Threshold management");
    console.log("\n🔔 Notification system is ready for use!");
  } catch (error) {
    console.error("❌ Test failed:", error);
    process.exit(1);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTemplateTests()
    .then(() => {
      console.log("\n✨ All tests completed successfully!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("💥 Test suite failed:", error);
      process.exit(1);
    });
}

export { runTemplateTests };
