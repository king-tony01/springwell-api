import { dbQuery, dbInsert } from "../config/db";

export class AdminModel {
  static async create(adminData: CreateAdminDTO): Promise<Admin> {
    const adminId = `ADM${Date.now()}${Math.floor(Math.random() * 1000)}`;

    const insertId = await dbInsert(
      `INSERT INTO admins (
        admin_id, email, password_hash, first_name, last_name, 
        phone_number, role_id, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        adminId,
        adminData.email,
        adminData.password,
        adminData.first_name,
        adminData.last_name,
        adminData.phone_number,
        adminData.role_id,
        adminData.created_by,
      ]
    );

    return this.findById(insertId) as Promise<Admin>;
  }

  static async findById(id: number): Promise<Admin | null> {
    const rows = await dbQuery<Admin>("SELECT * FROM admins WHERE id = ?", [
      id,
    ]);
    return rows[0] || null;
  }

  static async findByEmail(email: string): Promise<Admin | null> {
    const rows = await dbQuery<Admin>("SELECT * FROM admins WHERE email = ?", [
      email,
    ]);
    return rows[0] || null;
  }

  static async findByAdminId(adminId: string): Promise<Admin | null> {
    const rows = await dbQuery<Admin>(
      "SELECT * FROM admins WHERE admin_id = ?",
      [adminId]
    );
    return rows[0] || null;
  }

  static async getAllAdmins(): Promise<Admin[]> {
    const rows = await dbQuery<Admin>(
      `SELECT a.*, r.name as role_name 
       FROM admins a 
       LEFT JOIN roles r ON a.role_id = r.id 
       ORDER BY a.created_at DESC`
    );
    return rows;
  }

  static async updateLastLogin(adminId: number): Promise<void> {
    await dbQuery<any>(
      "UPDATE admins SET last_login = CURRENT_TIMESTAMP WHERE id = ?",
      [adminId]
    );
  }

  static async updateRole(adminId: number, roleId: number): Promise<void> {
    await dbQuery<any>(
      "UPDATE admins SET role_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [roleId, adminId]
    );
  }

  static async updateStatus(adminId: number, isActive: boolean): Promise<void> {
    await dbQuery<any>(
      "UPDATE admins SET is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [isActive, adminId]
    );
  }

  static async updatePassword(
    adminId: number,
    passwordHash: string
  ): Promise<void> {
    await dbQuery<any>(
      "UPDATE admins SET password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
      [passwordHash, adminId]
    );
  }

  static async getAdminWithPermissions(adminId: number): Promise<any | null> {
    const rows = await dbQuery<any>(
      `SELECT 
        a.*,
        r.name as role_name,
        r.description as role_description,
        GROUP_CONCAT(
          CONCAT(p.resource, ':', p.action, ':', p.name)
        ) as permissions
       FROM admins a
       LEFT JOIN roles r ON a.role_id = r.id
       LEFT JOIN role_permissions rp ON r.id = rp.role_id
       LEFT JOIN permissions p ON rp.permission_id = p.id
       WHERE a.id = ? AND a.is_active = TRUE
       GROUP BY a.id`,
      [adminId]
    );

    if (!rows[0]) return null;

    const admin = rows[0];
    admin.permissions = admin.permissions
      ? admin.permissions.split(",").map((p: string) => {
          const [resource, action, name] = p.split(":");
          return { resource, action, name };
        })
      : [];

    return admin;
  }

  static async checkPermission(
    adminId: number,
    resource: string,
    action: string
  ): Promise<boolean> {
    const rows = await dbQuery<{ count: number }>(
      `SELECT COUNT(*) as count
       FROM admins a
       JOIN roles r ON a.role_id = r.id
       JOIN role_permissions rp ON r.id = rp.role_id
       JOIN permissions p ON rp.permission_id = p.id
       WHERE a.id = ? AND a.is_active = TRUE 
       AND (p.resource = ? AND (p.action = ? OR p.action = 'all'))`,
      [adminId, resource, action]
    );

    return rows[0]?.count > 0;
  }

  static async delete(adminId: number): Promise<void> {
    await dbQuery<any>("DELETE FROM admins WHERE id = ?", [adminId]);
  }
}

export class RoleModel {
  static async create(roleData: CreateRoleDTO): Promise<Role> {
    const insertId = await dbInsert(
      "INSERT INTO roles (name, description) VALUES (?, ?)",
      [roleData.name, roleData.description]
    );

    // Assign permissions to the role
    if (roleData.permission_ids && roleData.permission_ids.length > 0) {
      const values = roleData.permission_ids
        .map((permissionId) => `(${insertId}, ${permissionId})`)
        .join(", ");

      await dbQuery<any>(
        `INSERT INTO role_permissions (role_id, permission_id) VALUES ${values}`
      );
    }

    return this.findById(insertId) as Promise<Role>;
  }

  static async findById(id: number): Promise<Role | null> {
    const rows = await dbQuery<Role>("SELECT * FROM roles WHERE id = ?", [id]);
    return rows[0] || null;
  }

  static async getAllRoles(): Promise<Role[]> {
    const rows = await dbQuery<Role>(
      "SELECT * FROM roles WHERE is_active = TRUE ORDER BY name"
    );
    return rows;
  }

  static async getRoleWithPermissions(roleId: number): Promise<any | null> {
    const rows = await dbQuery<any>(
      `SELECT 
        r.*,
        GROUP_CONCAT(
          JSON_OBJECT('id', p.id, 'name', p.name, 'resource', p.resource, 'action', p.action)
        ) as permissions
       FROM roles r
       LEFT JOIN role_permissions rp ON r.id = rp.role_id
       LEFT JOIN permissions p ON rp.permission_id = p.id
       WHERE r.id = ?
       GROUP BY r.id`,
      [roleId]
    );

    if (!rows[0]) return null;

    const role = rows[0];
    role.permissions = role.permissions
      ? role.permissions.split(",").map((p: string) => JSON.parse(p))
      : [];
    return role;
  }

  static async updatePermissions(
    roleId: number,
    permissionIds: number[]
  ): Promise<void> {
    // Remove existing permissions
    await dbQuery<any>("DELETE FROM role_permissions WHERE role_id = ?", [
      roleId,
    ]);

    // Add new permissions
    if (permissionIds.length > 0) {
      const values = permissionIds
        .map((permissionId) => `(${roleId}, ${permissionId})`)
        .join(", ");

      await dbQuery<any>(
        `INSERT INTO role_permissions (role_id, permission_id) VALUES ${values}`
      );
    }
  }

  static async delete(roleId: number): Promise<void> {
    await dbQuery<any>("DELETE FROM roles WHERE id = ?", [roleId]);
  }
}

export class PermissionModel {
  static async getAllPermissions(): Promise<Permission[]> {
    const rows = await dbQuery<Permission>(
      "SELECT * FROM permissions ORDER BY resource, action"
    );
    return rows;
  }

  static async getPermissionsByResource(
    resource: string
  ): Promise<Permission[]> {
    const rows = await dbQuery<Permission>(
      "SELECT * FROM permissions WHERE resource = ? ORDER BY action",
      [resource]
    );
    return rows;
  }
}
