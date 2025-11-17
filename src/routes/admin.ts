import { Router } from "express";
import {
  AdminAuthController,
  RoleController,
  PermissionController,
} from "../controllers/adminController";
import {
  authenticateAdmin,
  authorize,
  requireSuperAdmin,
} from "../middleware/adminAuth";

const router = Router();

// Public admin routes (no authentication required)
router.post("/login", AdminAuthController.login);

// Protected admin routes (authentication required)
router.use(authenticateAdmin);

// Admin management routes
router.get("/profile", AdminAuthController.getAdminById);
router.post("/change-password", AdminAuthController.changePassword);

// Admin management (requires manage_admins permission)
router.post("/", authorize("admins", "all"), AdminAuthController.createAdmin);
router.get("/", authorize("admins", "read"), AdminAuthController.getAllAdmins);
router.get(
  "/:id",
  authorize("admins", "read"),
  AdminAuthController.getAdminById
);
router.patch(
  "/:id/role",
  authorize("admins", "roles"),
  AdminAuthController.updateAdminRole
);
router.patch(
  "/:id/status",
  authorize("admins", "all"),
  AdminAuthController.updateAdminStatus
);

// Role management (super admin only)
router.get("/roles/all", requireSuperAdmin, RoleController.getAllRoles);
router.get("/roles/:id", requireSuperAdmin, RoleController.getRoleById);
router.post("/roles", requireSuperAdmin, RoleController.createRole);
router.patch(
  "/roles/:id/permissions",
  requireSuperAdmin,
  RoleController.updateRolePermissions
);

// Permission management (super admin only)
router.get(
  "/permissions/all",
  requireSuperAdmin,
  PermissionController.getAllPermissions
);
router.get(
  "/permissions/resource/:resource",
  requireSuperAdmin,
  PermissionController.getPermissionsByResource
);

export default router;
