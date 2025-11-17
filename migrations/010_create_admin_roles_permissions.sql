-- Migration: Create admin roles and permissions system
-- File: 010_create_admin_roles_permissions.sql

-- Create roles table
CREATE TABLE IF NOT EXISTS roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create permissions table
CREATE TABLE IF NOT EXISTS permissions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    resource VARCHAR(50) NOT NULL,
    action VARCHAR(50) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create role_permissions junction table
CREATE TABLE IF NOT EXISTS role_permissions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    role_id INT NOT NULL,
    permission_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE,
    UNIQUE KEY unique_role_permission (role_id, permission_id)
);

-- Insert default roles
INSERT INTO roles (name, description) VALUES
('super_admin', 'Super administrator with full system access'),
('admin', 'Regular administrator with limited access'),
('manager', 'Department manager with specific resource access'),
('operator', 'Operations staff with transaction approval rights');

-- Insert default permissions
INSERT INTO permissions (name, resource, action, description) VALUES
-- User management
('manage_users', 'users', 'all', 'Full user management access'),
('view_users', 'users', 'read', 'View user information'),
('suspend_users', 'users', 'suspend', 'Suspend/unsuspend user accounts'),

-- Account management
('manage_accounts', 'accounts', 'all', 'Full account management access'),
('view_accounts', 'accounts', 'read', 'View account information'),
('fund_accounts', 'accounts', 'fund', 'Fund user accounts from platform funds'),
('freeze_accounts', 'accounts', 'freeze', 'Freeze/unfreeze accounts'),

-- Transaction management
('manage_transactions', 'transactions', 'all', 'Full transaction management'),
('view_transactions', 'transactions', 'read', 'View transaction history'),
('approve_transactions', 'transactions', 'approve', 'Approve pending transactions'),
('generate_otp', 'transactions', 'otp', 'Generate OTP for transaction approval'),

-- Admin management
('manage_admins', 'admins', 'all', 'Full admin management access'),
('view_admins', 'admins', 'read', 'View admin information'),
('assign_roles', 'admins', 'roles', 'Assign roles to admins'),

-- System management
('view_analytics', 'system', 'analytics', 'View system analytics and reports'),
('manage_platform_accounts', 'system', 'platform_accounts', 'Manage platform accounts'),
('system_configuration', 'system', 'config', 'System configuration access');

-- Assign permissions to super_admin role (all permissions)
INSERT INTO role_permissions (role_id, permission_id)
SELECT 1, id FROM permissions;

-- Assign permissions to admin role (most permissions except admin management)
INSERT INTO role_permissions (role_id, permission_id)
SELECT 2, id FROM permissions 
WHERE name NOT IN ('manage_admins', 'assign_roles', 'system_configuration');

-- Assign permissions to manager role (limited permissions)
INSERT INTO role_permissions (role_id, permission_id)
SELECT 3, id FROM permissions 
WHERE name IN ('view_users', 'view_accounts', 'view_transactions', 'approve_transactions', 'generate_otp', 'view_analytics');

-- Assign permissions to operator role (transaction focused)
INSERT INTO role_permissions (role_id, permission_id)
SELECT 4, id FROM permissions 
WHERE name IN ('view_transactions', 'approve_transactions', 'generate_otp');