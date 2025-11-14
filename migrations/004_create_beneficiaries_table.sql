-- Migration: Create beneficiaries table
-- Date: 2025-11-14

CREATE TABLE IF NOT EXISTS beneficiaries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    beneficiary_account_number VARCHAR(20) NOT NULL,
    beneficiary_name VARCHAR(255) NOT NULL,
    beneficiary_bank VARCHAR(100) DEFAULT 'Springwell Bank',
    nickname VARCHAR(100),
    is_favorite BOOLEAN DEFAULT FALSE,
    transaction_count INT DEFAULT 0,
    last_transaction_date TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_beneficiary_account (beneficiary_account_number),
    UNIQUE KEY unique_user_beneficiary (user_id, beneficiary_account_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
