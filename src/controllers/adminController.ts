/// <reference path="../types/admin.d.ts" />

import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { AdminModel, RoleModel, PermissionModel } from "../models/Admin";

interface AuthenticatedRequest extends Request {
  admin?: any;
}

export class AdminAuthController {
  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body as AdminLoginDTO;

      if (!email || !password) {
        res.status(400).json({
          status: "error",
          message: "Email and password are required",
        });
        return;
      }

      // Find admin
      const admin = await AdminModel.findByEmail(email);
      if (!admin || !admin.is_active) {
        res.status(401).json({
          status: "error",
          message: "Invalid credentials or account is inactive",
        });
        return;
      }

      // Verify password
      const isValid = await bcrypt.compare(password, admin.password_hash);
      if (!isValid) {
        res.status(401).json({
          status: "error",
          message: "Invalid credentials",
        });
        return;
      }

      // Update last login
      await AdminModel.updateLastLogin(admin.id);

      // Get admin with permissions
      const adminWithPermissions = await AdminModel.getAdminWithPermissions(
        admin.id
      );

      // Generate JWT token
      const token = jwt.sign(
        {
          adminId: admin.id,
          email: admin.email,
          role: adminWithPermissions.role_name,
        },
        process.env.JWT_SECRET || "your-secret-key",
        { expiresIn: "8h" }
      );

      res.status(200).json({
        status: "success",
        message: "Login successful",
        data: {
          admin: {
            id: admin.id,
            admin_id: admin.admin_id,
            email: admin.email,
            first_name: admin.first_name,
            last_name: admin.last_name,
            role: adminWithPermissions.role_name,
            permissions: adminWithPermissions.permissions,
          },
          token,
        },
      });
    } catch (error) {
      console.error("Admin login error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async createAdmin(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      const { email, password, first_name, last_name, phone_number, role_id } =
        req.body;

      // Check if admin already exists
      const existingAdmin = await AdminModel.findByEmail(email);
      if (existingAdmin) {
        res.status(400).json({
          status: "error",
          message: "Admin with this email already exists",
        });
        return;
      }

      // Hash password
      const password_hash = await bcrypt.hash(password, 12);

      // Create admin
      const adminData: CreateAdminDTO = {
        email,
        password: password_hash,
        first_name,
        last_name,
        phone_number,
        role_id,
        created_by: req.admin.id,
      };

      const admin = await AdminModel.create(adminData);

      res.status(201).json({
        status: "success",
        message: "Admin created successfully",
        data: {
          id: admin.id,
          admin_id: admin.admin_id,
          email: admin.email,
          first_name: admin.first_name,
          last_name: admin.last_name,
          role_id: admin.role_id,
        },
      });
    } catch (error) {
      console.error("Create admin error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getAllAdmins(_req: Request, res: Response): Promise<void> {
    try {
      const admins = await AdminModel.getAllAdmins();

      res.status(200).json({
        status: "success",
        data: admins,
      });
    } catch (error) {
      console.error("Get admins error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getAdminById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const admin = await AdminModel.getAdminWithPermissions(Number(id));
      if (!admin) {
        res.status(404).json({
          status: "error",
          message: "Admin not found",
        });
        return;
      }

      res.status(200).json({
        status: "success",
        data: admin,
      });
    } catch (error) {
      console.error("Get admin error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async updateAdminRole(req: Request, res: Response): Promise<void> {
    try {
      const { admin_id, role_id } = req.body as UpdateAdminRoleDTO;

      await AdminModel.updateRole(admin_id, role_id);

      res.status(200).json({
        status: "success",
        message: "Admin role updated successfully",
      });
    } catch (error) {
      console.error("Update admin role error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async updateAdminStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { is_active } = req.body;

      await AdminModel.updateStatus(Number(id), Boolean(is_active));

      res.status(200).json({
        status: "success",
        message: "Admin status updated successfully",
      });
    } catch (error) {
      console.error("Update admin status error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async changePassword(
    req: AuthenticatedRequest,
    res: Response
  ): Promise<void> {
    try {
      const { current_password, new_password } = req.body;
      const adminId = req.admin.id;

      // Get current admin
      const admin = await AdminModel.findById(adminId);
      if (!admin) {
        res.status(404).json({
          status: "error",
          message: "Admin not found",
        });
        return;
      }

      // Verify current password
      const isValid = await bcrypt.compare(
        current_password,
        admin.password_hash
      );
      if (!isValid) {
        res.status(400).json({
          status: "error",
          message: "Current password is incorrect",
        });
        return;
      }

      // Hash new password
      const newPasswordHash = await bcrypt.hash(new_password, 12);

      // Update password
      await AdminModel.updatePassword(adminId, newPasswordHash);

      res.status(200).json({
        status: "success",
        message: "Password updated successfully",
      });
    } catch (error) {
      console.error("Change password error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }
}

export class RoleController {
  static async getAllRoles(_req: Request, res: Response): Promise<void> {
    try {
      const roles = await RoleModel.getAllRoles();

      res.status(200).json({
        status: "success",
        data: roles,
      });
    } catch (error) {
      console.error("Get roles error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getRoleById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const role = await RoleModel.getRoleWithPermissions(Number(id));
      if (!role) {
        res.status(404).json({
          status: "error",
          message: "Role not found",
        });
        return;
      }

      res.status(200).json({
        status: "success",
        data: role,
      });
    } catch (error) {
      console.error("Get role error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async createRole(req: Request, res: Response): Promise<void> {
    try {
      const roleData: CreateRoleDTO = req.body;

      const role = await RoleModel.create(roleData);

      res.status(201).json({
        status: "success",
        message: "Role created successfully",
        data: role,
      });
    } catch (error) {
      console.error("Create role error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async updateRolePermissions(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { id } = req.params;
      const { permission_ids } = req.body;

      await RoleModel.updatePermissions(Number(id), permission_ids);

      res.status(200).json({
        status: "success",
        message: "Role permissions updated successfully",
      });
    } catch (error) {
      console.error("Update role permissions error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }
}

export class PermissionController {
  static async getAllPermissions(_req: Request, res: Response): Promise<void> {
    try {
      const permissions = await PermissionModel.getAllPermissions();

      res.status(200).json({
        status: "success",
        data: permissions,
      });
    } catch (error) {
      console.error("Get permissions error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }

  static async getPermissionsByResource(
    req: Request,
    res: Response
  ): Promise<void> {
    try {
      const { resource } = req.params;

      const permissions = await PermissionModel.getPermissionsByResource(
        resource
      );

      res.status(200).json({
        status: "success",
        data: permissions,
      });
    } catch (error) {
      console.error("Get permissions by resource error:", error);
      res.status(500).json({
        status: "error",
        message: "Internal server error",
      });
    }
  }
}
