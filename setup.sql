-- =============================================
-- PawHaven – setup.sql
-- Run these SQL commands in phpMyAdmin (same tool used in CSC 392)
-- Creates the database and tables for the pet shop & vet system
-- =============================================

-- Step 1: Create the database
CREATE DATABASE IF NOT EXISTS pawhaven
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE pawhaven;

-- Step 2: Create appointments table
-- (Like the subscriptions table in CSC 392)
CREATE TABLE IF NOT EXISTS appointments (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    reference    VARCHAR(20)  NOT NULL UNIQUE,
    owner_name   VARCHAR(100) NOT NULL,
    phone        VARCHAR(20)  NOT NULL,
    email        VARCHAR(150) NOT NULL,
    pet_name     VARCHAR(80)  NOT NULL,
    pet_type     ENUM('dog', 'cat', 'bird', 'rabbit', 'fish', 'other') NOT NULL,
    service_type VARCHAR(50)  NOT NULL,
    appt_date    DATE         NOT NULL,
    appt_time    TIME         NOT NULL,
    notes        TEXT,
    status       ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'pending',
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_date  (appt_date),
    INDEX idx_status(status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Step 3: Create orders table (for pet shop purchases)
CREATE TABLE IF NOT EXISTS orders (
    id           INT AUTO_INCREMENT PRIMARY KEY,
    order_ref    VARCHAR(20)  NOT NULL UNIQUE,
    customer_name VARCHAR(100) NOT NULL,
    email        VARCHAR(150) NOT NULL,
    items_json   TEXT         NOT NULL,   -- JSON array of cart items
    total_amount DECIMAL(10,2) NOT NULL,
    status       ENUM('pending', 'paid', 'shipped', 'delivered') DEFAULT 'pending',
    created_at   DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Step 4: Seed sample appointments for testing
INSERT INTO appointments (reference, owner_name, phone, email, pet_name, pet_type, service_type, appt_date, appt_time, notes, status) VALUES
('PAW-DEMO0001', 'Adaeze Okonkwo', '+234 805 111 2222', 'adaeze@example.com', 'Max', 'dog', 'checkup', DATE_ADD(CURDATE(), INTERVAL 3 DAY), '10:00:00', 'Annual wellness check', 'confirmed'),
('PAW-DEMO0002', 'Tunde Bakare', '+234 901 333 4444', 'tunde@example.com', 'Whiskers', 'cat', 'vaccination', DATE_ADD(CURDATE(), INTERVAL 5 DAY), '14:00:00', 'First-time rabies vaccine', 'pending'),
('PAW-DEMO0003', 'Ngozi Eze', '+234 802 555 6666', 'ngozi@example.com', 'Polly', 'bird', 'checkup', DATE_ADD(CURDATE(), INTERVAL 7 DAY), '11:00:00', 'Feather loss concern', 'pending');

-- Done! Open phpMyAdmin and verify all tables are created correctly.
-- Then place all project files in the htdocs/pet-shop-vet-system/ folder of XAMPP.
