-- ===================================================
-- TaxiGo Database Schema
-- MySQL 8.0+ | UTC+5:30 (IST)
-- ===================================================

CREATE DATABASE IF NOT EXISTS taxigo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE taxigo;

SET foreign_key_checks = 0;

-- ===================================================
-- USERS TABLE
-- ===================================================
CREATE TABLE IF NOT EXISTS users (
    id            BIGINT UNSIGNED  NOT NULL AUTO_INCREMENT,
    name          VARCHAR(100)     NOT NULL,
    email         VARCHAR(150)     NOT NULL UNIQUE,
    phone         VARCHAR(15)      NOT NULL UNIQUE,
    password_hash VARCHAR(255)     NOT NULL,
    role          ENUM('CUSTOMER','DRIVER','ADMIN') NOT NULL DEFAULT 'CUSTOMER',
    profile_image VARCHAR(500)     DEFAULT NULL,
    is_active     TINYINT(1)       NOT NULL DEFAULT 1,
    email_verified TINYINT(1)      NOT NULL DEFAULT 0,
    phone_verified TINYINT(1)      NOT NULL DEFAULT 0,
    dark_mode     TINYINT(1)       NOT NULL DEFAULT 0,
    language      ENUM('en','hi')  NOT NULL DEFAULT 'en',
    wallet_balance DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
    reset_token   VARCHAR(255)     DEFAULT NULL,
    reset_token_expiry DATETIME    DEFAULT NULL,
    last_login    DATETIME         DEFAULT NULL,
    created_at    DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME         NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_email (email),
    INDEX idx_phone (phone),
    INDEX idx_role  (role),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- FAVOURITE LOCATIONS
-- ===================================================
CREATE TABLE IF NOT EXISTS favourite_locations (
    id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id     BIGINT UNSIGNED NOT NULL,
    label       VARCHAR(50)     NOT NULL,     -- Home, Work, Other
    address     VARCHAR(500)    NOT NULL,
    latitude    DECIMAL(10,8)   NOT NULL,
    longitude   DECIMAL(11,8)   NOT NULL,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- DRIVERS TABLE
-- ===================================================
CREATE TABLE IF NOT EXISTS drivers (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id             BIGINT UNSIGNED NOT NULL UNIQUE,
    license_number      VARCHAR(20)     NOT NULL UNIQUE,
    license_expiry      DATE            NOT NULL,
    aadhar_number       VARCHAR(12)     NOT NULL UNIQUE,
    vehicle_number      VARCHAR(20)     NOT NULL UNIQUE,
    vehicle_make        VARCHAR(50)     NOT NULL,
    vehicle_model       VARCHAR(50)     NOT NULL,
    vehicle_year        YEAR            NOT NULL,
    vehicle_color       VARCHAR(30)     NOT NULL,
    vehicle_category    ENUM('MINI','SEDAN','SUV') NOT NULL DEFAULT 'MINI',
    vehicle_image       VARCHAR(500)    DEFAULT NULL,
    is_available        TINYINT(1)      NOT NULL DEFAULT 0,
    is_approved         TINYINT(1)      NOT NULL DEFAULT 0,
    approval_status     ENUM('PENDING','APPROVED','REJECTED','SUSPENDED') NOT NULL DEFAULT 'PENDING',
    rejection_reason    VARCHAR(500)    DEFAULT NULL,
    current_latitude    DECIMAL(10,8)   DEFAULT NULL,
    current_longitude   DECIMAL(11,8)   DEFAULT NULL,
    total_rides         INT UNSIGNED    NOT NULL DEFAULT 0,
    total_earnings      DECIMAL(12,2)   NOT NULL DEFAULT 0.00,
    avg_rating          DECIMAL(3,2)    NOT NULL DEFAULT 0.00,
    rating_count        INT UNSIGNED    NOT NULL DEFAULT 0,
    created_at          DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_available (is_available),
    INDEX idx_approved  (is_approved),
    INDEX idx_category  (vehicle_category),
    INDEX idx_location  (current_latitude, current_longitude)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- BOOKINGS TABLE
-- ===================================================
CREATE TABLE IF NOT EXISTS bookings (
    id                  BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    booking_ref         VARCHAR(20)     NOT NULL UNIQUE,   -- TG20240001
    customer_id         BIGINT UNSIGNED NOT NULL,
    driver_id           BIGINT UNSIGNED DEFAULT NULL,
    vehicle_category    ENUM('MINI','SEDAN','SUV') NOT NULL,
    pickup_address      VARCHAR(500)    NOT NULL,
    pickup_latitude     DECIMAL(10,8)   NOT NULL,
    pickup_longitude    DECIMAL(11,8)   NOT NULL,
    drop_address        VARCHAR(500)    NOT NULL,
    drop_latitude       DECIMAL(10,8)   NOT NULL,
    drop_longitude      DECIMAL(11,8)   NOT NULL,
    distance_km         DECIMAL(8,2)    DEFAULT NULL,
    estimated_fare      DECIMAL(10,2)   NOT NULL,
    actual_fare         DECIMAL(10,2)   DEFAULT NULL,
    surge_multiplier    DECIMAL(4,2)    NOT NULL DEFAULT 1.00,
    status              ENUM('PENDING','ACCEPTED','DRIVER_ARRIVED','ONGOING','COMPLETED','CANCELLED') NOT NULL DEFAULT 'PENDING',
    cancellation_reason VARCHAR(500)    DEFAULT NULL,
    cancelled_by        ENUM('CUSTOMER','DRIVER','ADMIN') DEFAULT NULL,
    scheduled_at        DATETIME        DEFAULT NULL,      -- For scheduled rides
    accepted_at         DATETIME        DEFAULT NULL,
    pickup_at           DATETIME        DEFAULT NULL,
    completed_at        DATETIME        DEFAULT NULL,
    cancelled_at        DATETIME        DEFAULT NULL,
    otp                 VARCHAR(6)      DEFAULT NULL,      -- Ride start OTP
    promo_code          VARCHAR(20)     DEFAULT NULL,
    promo_discount      DECIMAL(10,2)   DEFAULT 0.00,
    payment_method      ENUM('CASH','UPI','CARD','WALLET') NOT NULL DEFAULT 'CASH',
    payment_status      ENUM('PENDING','PAID','REFUNDED','FAILED') NOT NULL DEFAULT 'PENDING',
    notes               VARCHAR(500)    DEFAULT NULL,
    created_at          DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (customer_id) REFERENCES users(id),
    FOREIGN KEY (driver_id)   REFERENCES drivers(id),
    INDEX idx_customer  (customer_id),
    INDEX idx_driver    (driver_id),
    INDEX idx_status    (status),
    INDEX idx_created   (created_at),
    INDEX idx_ref       (booking_ref)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- PAYMENTS TABLE
-- ===================================================
CREATE TABLE IF NOT EXISTS payments (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    booking_id      BIGINT UNSIGNED NOT NULL UNIQUE,
    transaction_ref VARCHAR(50)     NOT NULL UNIQUE,
    amount          DECIMAL(10,2)   NOT NULL,
    gst_amount      DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
    total_amount    DECIMAL(10,2)   NOT NULL,
    method          ENUM('CASH','UPI','CARD','WALLET') NOT NULL,
    status          ENUM('PENDING','SUCCESS','FAILED','REFUNDED') NOT NULL DEFAULT 'PENDING',
    gateway_ref     VARCHAR(100)    DEFAULT NULL,
    upi_id          VARCHAR(100)    DEFAULT NULL,
    card_last4      VARCHAR(4)      DEFAULT NULL,
    invoice_url     VARCHAR(500)    DEFAULT NULL,
    paid_at         DATETIME        DEFAULT NULL,
    created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (booking_id) REFERENCES bookings(id),
    INDEX idx_booking  (booking_id),
    INDEX idx_status   (status),
    INDEX idx_method   (method)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- RATINGS & REVIEWS
-- ===================================================
CREATE TABLE IF NOT EXISTS ratings (
    id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    booking_id  BIGINT UNSIGNED NOT NULL UNIQUE,
    reviewer_id BIGINT UNSIGNED NOT NULL,
    reviewee_id BIGINT UNSIGNED NOT NULL,
    reviewer_role ENUM('CUSTOMER','DRIVER') NOT NULL,
    rating      TINYINT         NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment     VARCHAR(1000)   DEFAULT NULL,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (booking_id)  REFERENCES bookings(id),
    FOREIGN KEY (reviewer_id) REFERENCES users(id),
    FOREIGN KEY (reviewee_id) REFERENCES users(id),
    INDEX idx_booking  (booking_id),
    INDEX idx_reviewee (reviewee_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- PROMO CODES
-- ===================================================
CREATE TABLE IF NOT EXISTS promo_codes (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    code            VARCHAR(20)     NOT NULL UNIQUE,
    description     VARCHAR(200)    NOT NULL,
    discount_type   ENUM('FLAT','PERCENT') NOT NULL DEFAULT 'FLAT',
    discount_value  DECIMAL(10,2)   NOT NULL,
    max_discount    DECIMAL(10,2)   DEFAULT NULL,
    min_fare        DECIMAL(10,2)   NOT NULL DEFAULT 0.00,
    usage_limit     INT UNSIGNED    DEFAULT NULL,
    used_count      INT UNSIGNED    NOT NULL DEFAULT 0,
    valid_from      DATETIME        NOT NULL,
    valid_until     DATETIME        NOT NULL,
    is_active       TINYINT(1)      NOT NULL DEFAULT 1,
    created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_code   (code),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- WALLET TRANSACTIONS
-- ===================================================
CREATE TABLE IF NOT EXISTS wallet_transactions (
    id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id         BIGINT UNSIGNED NOT NULL,
    booking_id      BIGINT UNSIGNED DEFAULT NULL,
    type            ENUM('CREDIT','DEBIT') NOT NULL,
    amount          DECIMAL(10,2)   NOT NULL,
    balance_before  DECIMAL(10,2)   NOT NULL,
    balance_after   DECIMAL(10,2)   NOT NULL,
    description     VARCHAR(200)    NOT NULL,
    reference       VARCHAR(100)    DEFAULT NULL,
    created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (user_id)    REFERENCES users(id),
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
    INDEX idx_user    (user_id),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- NOTIFICATIONS
-- ===================================================
CREATE TABLE IF NOT EXISTS notifications (
    id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id     BIGINT UNSIGNED NOT NULL,
    title       VARCHAR(200)    NOT NULL,
    message     TEXT            NOT NULL,
    type        ENUM('BOOKING','PAYMENT','PROMO','SYSTEM','RIDE_UPDATE') NOT NULL,
    is_read     TINYINT(1)      NOT NULL DEFAULT 0,
    booking_id  BIGINT UNSIGNED DEFAULT NULL,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_unread (user_id, is_read),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ===================================================
-- SOS ALERTS
-- ===================================================
CREATE TABLE IF NOT EXISTS sos_alerts (
    id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id     BIGINT UNSIGNED NOT NULL,
    booking_id  BIGINT UNSIGNED DEFAULT NULL,
    latitude    DECIMAL(10,8)   NOT NULL,
    longitude   DECIMAL(11,8)   NOT NULL,
    message     VARCHAR(500)    DEFAULT NULL,
    is_resolved TINYINT(1)      NOT NULL DEFAULT 0,
    resolved_by BIGINT UNSIGNED DEFAULT NULL,
    resolved_at DATETIME        DEFAULT NULL,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (user_id)    REFERENCES users(id),
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL,
    INDEX idx_unresolved (is_resolved)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET foreign_key_checks = 1;

-- ===================================================
-- SEED DATA
-- ===================================================

-- Admin user (password: Admin@123)
INSERT INTO users (name, email, phone, password_hash, role, is_active, email_verified)
VALUES ('TaxiGo Admin', 'admin@taxigo.in', '9999000001',
        '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LeA0JSlMnj8s7sSYi', 'ADMIN', 1, 1);

-- Sample promo codes
INSERT INTO promo_codes (code, description, discount_type, discount_value, max_discount, min_fare, usage_limit, valid_from, valid_until)
VALUES
('WELCOME50', 'Welcome offer - Flat Rs.50 off', 'FLAT', 50.00, NULL, 100.00, 1000, NOW(), DATE_ADD(NOW(), INTERVAL 1 YEAR)),
('TAXIGO20', '20% off on all rides', 'PERCENT', 20.00, 100.00, 150.00, 5000, NOW(), DATE_ADD(NOW(), INTERVAL 6 MONTH)),
('FIRST100', 'First ride Rs.100 off', 'FLAT', 100.00, NULL, 200.00, 1, NOW(), DATE_ADD(NOW(), INTERVAL 1 YEAR));

-- ===================================================
-- INDEXES FOR PERFORMANCE
-- ===================================================
CREATE INDEX IF NOT EXISTS idx_bookings_created_status ON bookings(created_at, status);
CREATE INDEX IF NOT EXISTS idx_drivers_location ON drivers(current_latitude, current_longitude, is_available);
