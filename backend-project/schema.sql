-- YK Company Database Schema
CREATE DATABASE IF NOT EXISTS yk_company;
USE yk_company;

CREATE TABLE IF NOT EXISTS yk_users (
    userID INT AUTO_INCREMENT PRIMARY KEY,
    userName VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    userRole ENUM('manager','customer') DEFAULT 'customer'
);

CREATE TABLE IF NOT EXISTS yk_buses (
    BusID INT AUTO_INCREMENT PRIMARY KEY,
    plateNumber VARCHAR(20) NOT NULL,
    totalSeats INT NOT NULL,
    busType VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS schedules (
    scheduleID INT AUTO_INCREMENT PRIMARY KEY,
    busID INT NOT NULL,
    routeName VARCHAR(100) NOT NULL,
    departurePoint VARCHAR(100) NOT NULL,
    destination VARCHAR(100) NOT NULL,
    departureTime DATETIME NOT NULL,
    estimatedArrivalTime DATETIME NOT NULL,
    ticketPrice DECIMAL(10,2) NOT NULL,
    scheduleStatus ENUM('active','cancelled','completed') DEFAULT 'active',
    FOREIGN KEY (busID) REFERENCES yk_buses(BusID) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS yk_bookings (
    bookingID INT AUTO_INCREMENT PRIMARY KEY,
    scheduleID INT NOT NULL,
    userID INT,
    passengerName VARCHAR(100) NOT NULL,
    passengerGender ENUM('Male','Female') NOT NULL,
    passengerPhone VARCHAR(20) NOT NULL,
    seatNumber INT NOT NULL,
    paymentStatus ENUM('pending','paid','cancelled') DEFAULT 'pending',
    bookingDate DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (scheduleID) REFERENCES schedules(scheduleID) ON DELETE CASCADE,
    FOREIGN KEY (userID) REFERENCES yk_users(userID) ON DELETE SET NULL,
    UNIQUE KEY unique_seat_schedule (scheduleID, seatNumber)
);

-- Insert a default manager account (password: admin123)
-- bcrypt hash for 'admin123'
INSERT INTO yk_users(userName, password, userRole) VALUES
('admin', '$2b$10$8K1p/a0dR1xqM8K3hJ5u4OQz1KZe0x2J1yF0vN3bW4cX5dE6fG7hI', 'manager');
