-- Migration script for Contact entity
-- Run this script to create the contacts table

CREATE TABLE IF NOT EXISTS contacts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    subject VARCHAR(200),
    message TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'UNREAD',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- Insert sample data (optional)
-- INSERT INTO contacts (name, email, phone, subject, message, status) VALUES
-- ('Ahmed Benali', 'ahmed@example.com', '+213 555 123 456', 'Question sur produit', 'Je souhaite avoir plus d''informations sur le canapé moderne.', 'UNREAD'),
-- ('Fatima Zohra', 'fatima@example.com', '+213 555 789 012', 'Délais de livraison', 'Quels sont vos délais de livraison pour Oran?', 'READ');

