-- ===================================================
-- TaxiGo Sample Data for Testing
-- Run after schema.sql
-- ===================================================

USE taxigo;

-- ===================================================
-- Sample Customers (password: Test@1234)
-- ===================================================
INSERT INTO users (name, email, phone, password_hash, role, is_active, email_verified, wallet_balance) VALUES
('Priya Sharma',   'priya@example.com',  '9876501001', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LeA0JSlMnj8s7sSYi', 'CUSTOMER', 1, 1, 250.00),
('Amit Patel',     'amit@example.com',   '9876501002', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LeA0JSlMnj8s7sSYi', 'CUSTOMER', 1, 1, 500.00),
('Sneha Gupta',    'sneha@example.com',  '9876501003', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LeA0JSlMnj8s7sSYi', 'CUSTOMER', 1, 1, 0.00),
('Rahul Verma',    'rahul@example.com',  '9876501004', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LeA0JSlMnj8s7sSYi', 'CUSTOMER', 1, 1, 150.00);

-- ===================================================
-- Sample Driver Users (password: Test@1234)
-- ===================================================
INSERT INTO users (name, email, phone, password_hash, role, is_active, email_verified) VALUES
('Ravi Kumar',     'ravi.driver@example.com',   '9876502001', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LeA0JSlMnj8s7sSYi', 'DRIVER', 1, 1),
('Suresh Singh',   'suresh.driver@example.com', '9876502002', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LeA0JSlMnj8s7sSYi', 'DRIVER', 1, 1),
('Manoj Yadav',    'manoj.driver@example.com',  '9876502003', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LeA0JSlMnj8s7sSYi', 'DRIVER', 1, 1);

-- ===================================================
-- Driver Profiles
-- ===================================================
INSERT INTO drivers (user_id, license_number, license_expiry, aadhar_number, vehicle_number,
  vehicle_make, vehicle_model, vehicle_year, vehicle_color, vehicle_category,
  is_available, is_approved, approval_status, current_latitude, current_longitude,
  total_rides, total_earnings, avg_rating, rating_count)
VALUES
-- Ravi - Sedan, Approved, Available (Mumbai Bandra)
((SELECT id FROM users WHERE email='ravi.driver@example.com'),
 'MH2020150012345', '2028-06-30', '234567890123', 'MH12AB1234',
 'Maruti Suzuki', 'Swift Dzire', 2021, 'White', 'SEDAN',
 1, 1, 'APPROVED', 19.0596, 72.8295,
 142, 21400.00, 4.80, 118),

-- Suresh - Mini, Approved, Available (Mumbai Andheri)
((SELECT id FROM users WHERE email='suresh.driver@example.com'),
 'MH2019160098765', '2027-12-31', '345678901234', 'MH04CD5678',
 'Maruti Suzuki', 'Alto 800', 2020, 'Silver', 'MINI',
 1, 1, 'APPROVED', 19.1136, 72.8697,
 89, 9800.00, 4.60, 75),

-- Manoj - SUV, Pending approval
((SELECT id FROM users WHERE email='manoj.driver@example.com'),
 'MH2021170054321', '2029-03-15', '456789012345', 'MH01EF9012',
 'Toyota', 'Innova Crysta', 2022, 'Black', 'SUV',
 0, 0, 'PENDING', NULL, NULL,
 0, 0.00, 0.00, 0);

-- ===================================================
-- Sample Bookings
-- ===================================================
INSERT INTO bookings (
  booking_ref, customer_id, driver_id, vehicle_category,
  pickup_address, pickup_latitude, pickup_longitude,
  drop_address, drop_latitude, drop_longitude,
  distance_km, estimated_fare, actual_fare, surge_multiplier,
  status, payment_method, payment_status, otp, created_at, accepted_at, pickup_at, completed_at
) VALUES

-- Completed booking (Priya - Ravi)
('TG1703001001',
 (SELECT id FROM users WHERE email='priya@example.com'),
 (SELECT id FROM drivers WHERE vehicle_number='MH12AB1234'),
 'SEDAN',
 'CST Station, Mumbai, Maharashtra',         18.9398, 72.8355,
 'Bandra West, Mumbai, Maharashtra',         19.0596, 72.8295,
 12.40, 260.00, 255.00, 1.00,
 'COMPLETED', 'UPI', 'PAID', '8472',
 DATE_SUB(NOW(), INTERVAL 2 DAY),
 DATE_SUB(NOW(), INTERVAL 2 DAY) + INTERVAL 3 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) + INTERVAL 18 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) + INTERVAL 55 MINUTE),

-- Completed booking (Amit - Suresh)
('TG1703001002',
 (SELECT id FROM users WHERE email='amit@example.com'),
 (SELECT id FROM drivers WHERE vehicle_number='MH04CD5678'),
 'MINI',
 'Dadar Station, Mumbai, Maharashtra',       19.0178, 72.8478,
 'Powai, Mumbai, Maharashtra',               19.1176, 72.9060,
 13.80, 210.00, 210.00, 1.00,
 'COMPLETED', 'CASH', 'PAID', '3291',
 DATE_SUB(NOW(), INTERVAL 1 DAY),
 DATE_SUB(NOW(), INTERVAL 1 DAY) + INTERVAL 5 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) + INTERVAL 20 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) + INTERVAL 58 MINUTE),

-- Cancelled booking
('TG1703001003',
 (SELECT id FROM users WHERE email='sneha@example.com'),
 NULL, 'SEDAN',
 'Andheri East, Mumbai, Maharashtra',        19.1136, 72.8697,
 'Juhu Beach, Mumbai, Maharashtra',          19.0883, 72.8266,
 7.20, 175.00, NULL, 1.00,
 'CANCELLED', 'CASH', 'PENDING', '5533',
 DATE_SUB(NOW(), INTERVAL 3 HOUR),
 NULL, NULL, NULL),

-- Active booking (Rahul - Ravi, Ongoing)
('TG1703001004',
 (SELECT id FROM users WHERE email='rahul@example.com'),
 (SELECT id FROM drivers WHERE vehicle_number='MH12AB1234'),
 'SEDAN',
 'Kurla Station, Mumbai, Maharashtra',       19.0728, 72.8826,
 'BKC, Mumbai, Maharashtra',                 19.0596, 72.8656,
 4.80, 140.00, NULL, 1.15,
 'ONGOING', 'WALLET', 'PENDING', '7741',
 DATE_SUB(NOW(), INTERVAL 25 MINUTE),
 DATE_SUB(NOW(), INTERVAL 20 MINUTE),
 DATE_SUB(NOW(), INTERVAL 10 MINUTE),
 NULL);

-- ===================================================
-- Payments for completed bookings
-- ===================================================
INSERT INTO payments (booking_id, transaction_ref, amount, gst_amount, total_amount, method, status, upi_id, paid_at)
VALUES
((SELECT id FROM bookings WHERE booking_ref='TG1703001001'),
 'TXN4A2B3C4D5E6F', 255.00, 12.75, 267.75, 'UPI', 'SUCCESS', 'priya@paytm',
 DATE_SUB(NOW(), INTERVAL 2 DAY) + INTERVAL 55 MINUTE),

((SELECT id FROM bookings WHERE booking_ref='TG1703001002'),
 'TXN7G8H9I0J1K2L', 210.00, 10.50, 220.50, 'CASH', 'SUCCESS', NULL,
 DATE_SUB(NOW(), INTERVAL 1 DAY) + INTERVAL 58 MINUTE);

-- ===================================================
-- Ratings
-- ===================================================
INSERT INTO ratings (booking_id, reviewer_id, reviewee_id, reviewer_role, rating, comment) VALUES
((SELECT id FROM bookings WHERE booking_ref='TG1703001001'),
 (SELECT id FROM users WHERE email='priya@example.com'),
 (SELECT id FROM users WHERE email='ravi.driver@example.com'),
 'CUSTOMER', 5, 'Excellent driver! Very professional and arrived on time. Car was clean.'),

((SELECT id FROM bookings WHERE booking_ref='TG1703001002'),
 (SELECT id FROM users WHERE email='amit@example.com'),
 (SELECT id FROM users WHERE email='suresh.driver@example.com'),
 'CUSTOMER', 4, 'Good ride, reached safely. Could improve AC.');

-- ===================================================
-- Favourite Locations
-- ===================================================
INSERT INTO favourite_locations (user_id, label, address, latitude, longitude) VALUES
((SELECT id FROM users WHERE email='priya@example.com'),
 'Home', 'Bandra West, Mumbai, Maharashtra 400050', 19.0596, 72.8295),
((SELECT id FROM users WHERE email='priya@example.com'),
 'Work', 'BKC, Bandra Kurla Complex, Mumbai 400051', 19.0596, 72.8656),
((SELECT id FROM users WHERE email='amit@example.com'),
 'Home', 'Andheri West, Mumbai 400058', 19.1274, 72.8342);

-- ===================================================
-- Notifications
-- ===================================================
INSERT INTO notifications (user_id, title, message, type, is_read, booking_id) VALUES
((SELECT id FROM users WHERE email='priya@example.com'),
 'Ride Completed! ⭐', 'Your ride to Bandra West is complete. Fare: ₹255. Please rate your experience.',
 'BOOKING', 1, (SELECT id FROM bookings WHERE booking_ref='TG1703001001')),

((SELECT id FROM users WHERE email='priya@example.com'),
 '🎁 Special Offer!', 'Get 20% off on your next 3 rides with code TAXIGO20. Valid this month!',
 'PROMO', 0, NULL),

((SELECT id FROM users WHERE email='rahul@example.com'),
 'Ride Started! 🛣️', 'Your ride has started. ETA to BKC: 15 minutes. Safe journey!',
 'RIDE_UPDATE', 0, (SELECT id FROM bookings WHERE booking_ref='TG1703001004'));

-- ===================================================
-- Wallet Transactions
-- ===================================================
INSERT INTO wallet_transactions (user_id, type, amount, balance_before, balance_after, description, reference)
VALUES
((SELECT id FROM users WHERE email='priya@example.com'),
 'CREDIT', 500.00, 0.00, 500.00, 'Wallet top-up', 'TOPUP-001'),
((SELECT id FROM users WHERE email='priya@example.com'),
 'DEBIT', 250.00, 500.00, 250.00, 'Ride payment – TG1703001001', 'TXN4A2B3C4D5E6F'),
((SELECT id FROM users WHERE email='amit@example.com'),
 'CREDIT', 500.00, 0.00, 500.00, 'Wallet top-up', 'TOPUP-002');

SELECT 'Sample data inserted successfully!' AS status;
