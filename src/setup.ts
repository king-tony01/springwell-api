import DatabaseSetup from "./utils/dbSetup";

async function setupDatabase() {
  const dbSetup = new DatabaseSetup();

  try {
    console.log("🔧 Initializing Springwell Bank Database...");
    await dbSetup.initializeDatabase();
    console.log("✅ Database setup completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Database setup failed:", error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  setupDatabase();
}

export default setupDatabase;
