import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AdminModel } from "../models/Admin";

interface AuthenticatedRequest extends Request {
  admin?: any;
}

export const authenticateAdmin = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");

    if (!token) {
      res.status(401).json({
        status: "error",
        message: "Access denied. No token provided.",
      });
      return;
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "your-secret-key"
    ) as any;
    const admin = await AdminModel.getAdminWithPermissions(decoded.adminId);

    if (!admin || !admin.is_active) {
      res.status(401).json({
        status: "error",
        message: "Invalid token or admin account is inactive.",
      });
      return;
    }

    req.admin = admin;
    next();
  } catch (error) {
    res.status(401).json({
      status: "error",
      message: "Invalid token.",
    });
  }
};

export const authorize = (resource: string, action: string) => {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.admin) {
        res.status(401).json({
          status: "error",
          message: "Authentication required.",
        });
        return;
      }

      const hasPermission = await AdminModel.checkPermission(
        req.admin.id,
        resource,
        action
      );

      if (!hasPermission) {
        res.status(403).json({
          status: "error",
          message: `Access denied. Required permission: ${action} on ${resource}`,
        });
        return;
      }

      next();
    } catch (error) {
      res.status(500).json({
        status: "error",
        message: "Authorization check failed.",
      });
    }
  };
};

export const requireSuperAdmin = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  if (!req.admin || req.admin.role_name !== "super_admin") {
    res.status(403).json({
      status: "error",
      message: "Super admin access required.",
    });
    return;
  }
  next();
};

export const validateAdminOwnership = (adminIdField: string = "admin_id") => {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): void => {
    const requestedAdminId = req.params[adminIdField] || req.body[adminIdField];

    // Super admins can access any admin's data
    if (req.admin.role_name === "super_admin") {
      next();
      return;
    }

    // Regular admins can only access their own data
    if (req.admin.id !== parseInt(requestedAdminId)) {
      res.status(403).json({
        status: "error",
        message: "Access denied. You can only access your own data.",
      });
      return;
    }

    next();
  };
};
