-- Migration: Create OTP and platform accounts
-- File: 012_create_otp_platform_accounts.sql

-- Create OTP table
CREATE TABLE IF NOT EXISTS otps (
    id INT PRIMARY KEY AUTO_INCREMENT,
    otp_code VARCHAR(10) NOT NULL,
    user_id INT NOT NULL,
    transaction_id INT NULL,
    generated_by_admin INT NOT NULL,
    purpose ENUM('transaction_approval', 'account_verification', 'password_reset') NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    is_used BOOLEAN DEFAULT FALSE,
    used_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
    FOREIGN KEY (generated_by_admin) REFERENCES admins(id) ON DELETE CASCADE,
    INDEX idx_otp_code (otp_code),
    INDEX idx_otp_user (user_id),
    INDEX idx_otp_transaction (transaction_id),
    INDEX idx_otp_expires (expires_at),
    INDEX idx_otp_purpose (purpose)
);

-- Create platform accounts table
CREATE TABLE IF NOT EXISTS platform_accounts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    account_id INT NOT NULL UNIQUE,
    account_type ENUM('main_vault', 'fees_collection', 'interest_payment', 'operational') NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
    INDEX idx_platform_type (account_type),
    INDEX idx_platform_active (is_active)
);

-- Create admin funding table
CREATE TABLE IF NOT EXISTS admin_fundings (
    id INT PRIMARY KEY AUTO_INCREMENT,
    admin_id INT NOT NULL,
    target_account_id INT NOT NULL,
    platform_account_id INT NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    purpose TEXT NOT NULL,
    transaction_reference VARCHAR(50) NOT NULL UNIQUE,
    status ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
    approved_by INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE,
    FOREIGN KEY (target_account_id) REFERENCES accounts(id) ON DELETE CASCADE,
    FOREIGN KEY (platform_account_id) REFERENCES platform_accounts(account_id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES admins(id) ON DELETE SET NULL,
    INDEX idx_funding_admin (admin_id),
    INDEX idx_funding_target (target_account_id),
    INDEX idx_funding_platform (platform_account_id),
    INDEX idx_funding_status (status),
    INDEX idx_funding_reference (transaction_reference)
);

-- Update transactions table to require OTP approval
ALTER TABLE transactions 
ADD COLUMN otp_verified BOOLEAN DEFAULT FALSE,
ADD COLUMN otp_id INT NULL,
ADD COLUMN requires_otp BOOLEAN DEFAULT TRUE,
ADD FOREIGN KEY (otp_id) REFERENCES otps(id) ON DELETE SET NULL;

-- Add index for OTP verification
ALTER TABLE transactions ADD INDEX idx_transaction_otp_verified (otp_verified);
ALTER TABLE transactions ADD INDEX idx_transaction_requires_otp (requires_otp);