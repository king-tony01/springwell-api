import balanceMonitoringService from "./balanceMonitoringService";

export class ScheduledServices {
  private static balanceCheckInterval: NodeJS.Timeout | null = null;

  /**
   * Start all scheduled services
   */
  static start(): void {
    console.log("Starting scheduled services...");
    this.startBalanceMonitoring();
  }

  /**
   * Stop all scheduled services
   */
  static stop(): void {
    console.log("Stopping scheduled services...");
    this.stopBalanceMonitoring();
  }

  /**
   * Start balance monitoring service
   * Runs every 6 hours by default
   */
  private static startBalanceMonitoring(): void {
    // Run initial check after 5 minutes
    setTimeout(() => {
      this.runBalanceCheck();
    }, 5 * 60 * 1000);

    // Then run every 6 hours
    this.balanceCheckInterval = setInterval(() => {
      this.runBalanceCheck();
    }, 6 * 60 * 60 * 1000);

    console.log("Balance monitoring service started (runs every 6 hours)");
  }

  /**
   * Stop balance monitoring service
   */
  private static stopBalanceMonitoring(): void {
    if (this.balanceCheckInterval) {
      clearInterval(this.balanceCheckInterval);
      this.balanceCheckInterval = null;
      console.log("Balance monitoring service stopped");
    }
  }

  /**
   * Run balance check manually
   */
  private static async runBalanceCheck(): Promise<void> {
    try {
      console.log("Running scheduled balance check...");
      await balanceMonitoringService.checkAllAccountBalances();
      console.log("Scheduled balance check completed successfully");
    } catch (error) {
      console.error("Scheduled balance check failed:", error);
    }
  }

  /**
   * Get status of all scheduled services
   */
  static getStatus(): object {
    return {
      balanceMonitoring: {
        running: this.balanceCheckInterval !== null,
        interval: "6 hours",
        nextCheck: this.balanceCheckInterval
          ? new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString()
          : null,
      },
    };
  }
}

// Handle graceful shutdown
process.on("SIGINT", () => {
  console.log("Received SIGINT, stopping scheduled services...");
  ScheduledServices.stop();
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("Received SIGTERM, stopping scheduled services...");
  ScheduledServices.stop();
  process.exit(0);
});
