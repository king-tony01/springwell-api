import express, { Application, Request, Response } from "express";
import cors from "cors";
import morgan from "morgan";
import routes from "./routes";

const app: Application = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// Health check route
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "success",
    message: "Springwell Bank API is running",
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.get("/api/v1", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "success",
    message: "Welcome to Springwell Bank API v1",
    endpoints: {
      auth: "/api/v1/auth",
      accounts: "/api/v1/accounts",
      transactions: "/api/v1/transactions",
      beneficiaries: "/api/v1/beneficiaries",
      notifications: "/api/v1/notifications",
    },
  });
});

// Mount API routes
app.use("/api/v1", routes);

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({
    status: "error",
    message: "Route not found",
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🏦 Springwell Bank API running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
});

export default app;
