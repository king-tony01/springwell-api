-- Run all migrations in order
-- Date: 2025-11-14

USE springwell_bank;

-- 1. Create users table
SOURCE 001_create_users_table.sql;

-- 2. Create accounts table
SOURCE 002_create_accounts_table.sql;

-- 3. Create transactions table
SOURCE 003_create_transactions_table.sql;

-- 4. Create beneficiaries table
SOURCE 004_create_beneficiaries_table.sql;

-- 5. Create transaction_limits table
SOURCE 005_create_transaction_limits_table.sql;

-- 6. Create notifications table
SOURCE 006_create_notifications_table.sql;

-- 7. Create audit_logs table
SOURCE 007_create_audit_logs_table.sql;

-- 8. Create password_reset_tokens table
SOURCE 008_create_password_reset_tokens_table.sql;

-- 9. Create sessions table
SOURCE 009_create_sessions_table.sql;

SELECT 'All migrations completed successfully!' as status;
