-- ============================================
-- Sample Seed Data for Development/Testing
-- ============================================
-- This file contains sample data to help with development
-- ============================================

USE mahindra_sales;

-- Insert Sample Salesman Users
-- Note: Passwords should be hashed in production
-- For now, we'll use placeholder hashes - replace with actual bcrypt hashes
INSERT INTO users (username, password, name, role, disabled, first_login, temporary_password) 
VALUES 
    ('rajesh', '$2b$10$placeholder', 'Rajesh Kumar', 'salesman', FALSE, FALSE, FALSE),
    ('priya', '$2b$10$placeholder', 'Priya Sharma', 'salesman', FALSE, TRUE, TRUE),
    ('amit', '$2b$10$placeholder', 'Amit Singh', 'salesman', FALSE, FALSE, FALSE)
ON DUPLICATE KEY UPDATE name=VALUES(name);

-- Insert Sample Customers
INSERT INTO customers (first_name, middle_name, last_name, mobile, address, created_by) 
VALUES 
    ('Amit', 'Kumar', 'Singh', '9876543210', '123 Main Street, Sector 5, City, State - 123456', 1),
    ('Priya', NULL, 'Sharma', '9876543211', '456 Park Avenue, Sector 10, City, State - 123456', 1),
    ('Vikram', 'R', 'Patel', '9876543212', '789 Gandhi Road, Sector 15, City, State - 123456', 1),
    ('Ravi', 'Kumar', 'Verma', '9876543213', '321 Nehru Nagar, Sector 20, City, State - 123456', 2)
ON DUPLICATE KEY UPDATE mobile=mobile;

-- Insert Sample Locations
INSERT INTO customer_locations (customer_id, latitude, longitude, area, city, state, full_address)
VALUES 
    (1, 28.7041, 77.1025, 'Sector 5', 'Delhi', 'Delhi', 'Sector 5, Delhi, Delhi'),
    (2, 28.6139, 77.2090, 'Sector 10', 'Delhi', 'Delhi', 'Sector 10, Delhi, Delhi'),
    (3, 28.5355, 77.3910, 'Sector 15', 'Gurgaon', 'Haryana', 'Sector 15, Gurgaon, Haryana'),
    (4, 28.4089, 77.0378, 'Sector 20', 'Noida', 'Uttar Pradesh', 'Sector 20, Noida, Uttar Pradesh')
ON DUPLICATE KEY UPDATE customer_id=customer_id;

-- Insert Sample Tractors
INSERT INTO tractors (customer_id, brand, model, purpose_for_use, purchased_from, purchase_price, notes)
VALUES 
    (1, 'Mahindra', '575 DI', 'Farming', 'Commonwealth Tractors', 450000.00, 'Primary farm use'),
    (1, 'John Deere', '5050D', 'Trolley', 'John Deere Dealer', 550000.00, 'Used for hauling'),
    (2, 'Mahindra', 'Arjun 555', 'Loader', 'Commonwealth Tractors', 600000.00, 'Loader attachment'),
    (3, 'Sonalika', 'DI 60', 'Farming', 'Sonalika Dealer', 520000.00, NULL),
    (4, 'Mahindra', 'Yuvo 575', 'Farming', 'Commonwealth Tractors', 470000.00, NULL)
ON DUPLICATE KEY UPDATE customer_id=customer_id;

-- Insert Sample Enquiries
INSERT INTO enquiries (customer_id, enquiry_type, mahindra_model, quantity, priority, purchase_timeframe, trolley, implements, status, created_by)
VALUES 
    (1, 'new_purchase', 'Arjun 605', 1, 'hot', 'within-week', TRUE, FALSE, 'pending', 1),
    (2, 'service', NULL, 1, 'warm', NULL, FALSE, FALSE, 'pending', 1),
    (3, 'new_purchase', '575 DI', 2, 'hot', '15-days', TRUE, TRUE, 'in_progress', 1),
    (4, 'repair', NULL, 1, 'cold', NULL, FALSE, FALSE, 'pending', 2)
ON DUPLICATE KEY UPDATE customer_id=customer_id;

-- Insert Sample Follow-ups
INSERT INTO follow_ups (enquiry_id, customer_id, assigned_to, follow_up_date, follow_up_time, status, notes)
VALUES 
    (1, 1, 1, CURDATE(), '10:00:00', 'pending', 'Follow up on Arjun 605 enquiry'),
    (2, 2, 1, CURDATE(), '14:30:00', 'pending', 'Service follow-up'),
    (3, 3, 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '16:00:00', 'pending', 'Check on bulk purchase'),
    (4, 4, 2, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '11:00:00', 'pending', 'Repair enquiry follow-up')
ON DUPLICATE KEY UPDATE enquiry_id=enquiry_id;

-- Insert Sample Sales Metrics (Current Month)
INSERT INTO sales_metrics (user_id, month, year, new_customers, enquiries, tractors_sold)
VALUES 
    (1, MONTH(CURDATE()), YEAR(CURDATE()), 24, 48, 12),
    (2, MONTH(CURDATE()), YEAR(CURDATE()), 15, 32, 8),
    (3, MONTH(CURDATE()), YEAR(CURDATE()), 18, 35, 10)
ON DUPLICATE KEY UPDATE 
    new_customers=VALUES(new_customers),
    enquiries=VALUES(enquiries),
    tractors_sold=VALUES(tractors_sold);

-- ============================================
-- End of Seed Data
-- ============================================

