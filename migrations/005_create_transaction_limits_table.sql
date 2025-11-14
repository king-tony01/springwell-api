-- Migration: Create transaction_limits table
-- Date: 2025-11-14

CREATE TABLE IF NOT EXISTS transaction_limits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    account_id INT NOT NULL,
    daily_transfer_limit DECIMAL(15, 2) DEFAULT 100000.00,
    daily_withdrawal_limit DECIMAL(15, 2) DEFAULT 50000.00,
    single_transaction_limit DECIMAL(15, 2) DEFAULT 50000.00,
    daily_transfer_used DECIMAL(15, 2) DEFAULT 0.00,
    daily_withdrawal_used DECIMAL(15, 2) DEFAULT 0.00,
    limit_reset_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_account_id (account_id),
    INDEX idx_limit_reset_date (limit_reset_date),
    UNIQUE KEY unique_user_account (user_id, account_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
