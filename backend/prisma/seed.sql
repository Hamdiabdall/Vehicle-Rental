
-- Seed Admin
INSERT INTO User (id, email, password, firstName, lastName, role, emailVerified, isActive, createdAt, updatedAt)
VALUES (UUID(), 'admin@vehiclerental.com', '$2b$10$2v6hIDXvaOQGAyoc4.puQ.bCLsHgzfzhbWEpFx2uqY8ZYTVJ.knfm', 'Admin', 'System', 'ADMIN', 1, 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE
  password=VALUES(password),
  firstName=VALUES(firstName),
  lastName=VALUES(lastName),
  role=VALUES(role),
  emailVerified=VALUES(emailVerified),
  isActive=VALUES(isActive),
  updatedAt=NOW();

-- Seed Employee
INSERT INTO User (id, email, password, firstName, lastName, role, emailVerified, isActive, createdAt, updatedAt)
VALUES (UUID(), 'employee@vehiclerental.com', '$2b$10$2v6hIDXvaOQGAyoc4.puQ.bCLsHgzfzhbWEpFx2uqY8ZYTVJ.knfm', 'John', 'Doe', 'EMPLOYEE', 1, 1, NOW(), NOW())
ON DUPLICATE KEY UPDATE
  password=VALUES(password),
  firstName=VALUES(firstName),
  lastName=VALUES(lastName),
  role=VALUES(role),
  emailVerified=VALUES(emailVerified),
  isActive=VALUES(isActive),
  updatedAt=NOW();

-- Seed Vehicles
INSERT INTO Vehicle (id, brand, model, year, color, licensePlate, vin, pricePerDay, fuelType, transmission, seats, description, features, status, createdAt, updatedAt)
VALUES
(UUID(), 'Toyota', 'Corolla', 2023, 'White', 'ABC-123', '1HGBH41JXMN109186', 45.99, 'Gasoline', 'Automatic', 5, 'Economical sedan', '["GPS", "Air Conditioning", "Bluetooth"]', 'AVAILABLE', NOW(), NOW()),
(UUID(), 'BMW', 'X5', 2022, 'Black', 'XYZ-789', '5UXKR0C50F0P12345', 89.99, 'Diesel', 'Automatic', 7, 'Luxury SUV', '["GPS", "Leather Seats", "Sunroof", "Parking Sensors"]', 'AVAILABLE', NOW(), NOW()),
(UUID(), 'Mercedes', 'C-Class', 2023, 'Silver', 'DEF-456', 'WDDGF8BB4AF123456', 75.50, 'Hybrid', 'Automatic', 5, 'Elegant sedan', '["GPS", "Premium Sound System", "Heated Seats"]', 'AVAILABLE', NOW(), NOW())
ON DUPLICATE KEY UPDATE licensePlate=licensePlate;
