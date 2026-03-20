-- Database Setup for Resource Management System
-- Run this in your MySQL database 'resource_management_db'

-- 1. Create Users Table
CREATE TABLE IF NOT EXISTS User (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('ADMIN', 'USER', 'APPROVER', 'MAINTENANCE') DEFAULT 'USER',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create Resources Table
CREATE TABLE IF NOT EXISTS Resource (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL, -- Classroom, Lab, etc.
    building VARCHAR(100) NOT NULL,
    floor INT,
    capacity INT,
    status ENUM('AVAILABLE', 'OCCUPIED', 'MAINTENANCE') DEFAULT 'AVAILABLE',
    description TEXT
);

-- 3. Create Facilities Table (Equipment in resources)
CREATE TABLE IF NOT EXISTS Facility (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    detail VARCHAR(255),
    resourceId INT,
    FOREIGN KEY (resourceId) REFERENCES Resource(id) ON DELETE CASCADE
);

-- 4. Create Cupboards Table (Storage in resources)
CREATE TABLE IF NOT EXISTS Cupboard (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    detail VARCHAR(255),
    resourceId INT,
    FOREIGN KEY (resourceId) REFERENCES Resource(id) ON DELETE CASCADE
);

-- 5. Create Bookings Table
CREATE TABLE IF NOT EXISTS Booking (
    id INT AUTO_INCREMENT PRIMARY KEY,
    userId INT,
    resourceId INT,
    startTime DATETIME NOT NULL,
    endTime DATETIME NOT NULL,
    purpose TEXT,
    status ENUM('PENDING', 'APPROVED', 'REJECTED', 'COMPLETED') DEFAULT 'PENDING',
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES User(id),
    FOREIGN KEY (resourceId) REFERENCES Resource(id)
);

-- 6. Create Maintenance Tasks Table
CREATE TABLE IF NOT EXISTS MaintenanceTask (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resourceId INT,
    description TEXT NOT NULL,
    priority ENUM('LOW', 'MEDIUM', 'HIGH') DEFAULT 'MEDIUM',
    status ENUM('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'PENDING') DEFAULT 'PENDING',
    scheduledDate DATETIME,
    assignedTo VARCHAR(255),
    createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (resourceId) REFERENCES Resource(id)
);

-- ==========================================
-- SEED DATA (Comprehensive)
-- ==========================================

-- Users
INSERT INTO User (name, email, password, role) VALUES 
('Admin User', 'admin@rms.com', 'admin123', 'ADMIN'),
('Faculty Member', 'faculty@rms.com', 'user123', 'APPROVER'),
('Maintenance Staff', 'fixit@rms.com', 'fix123', 'MAINTENANCE'),
('Student User', 'student@rms.com', 'student123', 'USER');

-- Resources
INSERT INTO Resource (name, type, building, floor, capacity, status, description) VALUES 
('Lecture Hall 101', 'Classroom', 'Science Block', 1, 60, 'AVAILABLE', 'Main lecture hall for physics and chemistry classes.'),
('Main Auditorium', 'Auditorium', 'Admin Block', 0, 300, 'OCCUPIED', 'Large auditorium for events and seminars.'),
('Computer Lab A', 'Lab', 'Tech Hub', 2, 30, 'AVAILABLE', 'High-performance computing lab.'),
('Conference Room B', 'Meeting Room', 'Admin Block', 2, 12, 'MAINTENANCE', 'Executive meeting room.'),
('Chemistry Lab', 'Lab', 'Science Block', 2, 25, 'AVAILABLE', 'Fully equipped chemistry experimentation lab.'),
('Seminar Hall', 'Hall', 'Library', 1, 100, 'OCCUPIED', 'Quiet hall for seminars and reading sessions.');

-- Facilities
INSERT INTO Facility (name, detail, resourceId) VALUES 
('Projector', 'HD 4K Projector', 1),
('Sound System', 'Dolby Surround', 1),
('Air Conditioning', 'Central HVAC', 1),
('Whiteboard', 'Large Magnetic', 2),
('Computers', '30x Dell Workstations', 3),
('Video Conf', 'Polycom System', 4);

-- Cupboards
INSERT INTO Cupboard (name, detail, resourceId) VALUES 
('Storage A', '4 Shelves - Lab Equipment', 1),
('Storage B', '2 Shelves - Textbooks', 1),
('Chemical Safe', 'Locked Storage for Chemicals', 5),
('AV Cabinet', 'Audio Visual Equipment', 2);

-- Bookings
INSERT INTO Booking (userId, resourceId, startTime, endTime, purpose, status) VALUES 
(4, 1, '2026-02-01 10:00:00', '2026-02-01 12:00:00', 'Study Group', 'PENDING'),
(2, 2, '2026-02-02 14:00:00', '2026-02-02 16:00:00', 'Practical Exam', 'APPROVED'),
(2, 3, '2026-01-28 09:00:00', '2026-01-28 11:00:00', 'Coding Workshop', 'COMPLETED'),
(4, 4, '2026-01-30 15:00:00', '2026-01-30 16:00:00', 'Club Meeting', 'REJECTED');

-- Maintenance Tasks
INSERT INTO MaintenanceTask (resourceId, description, priority, status, assignedTo) VALUES 
(4, 'Fix broken chair', 'MEDIUM', 'IN_PROGRESS', 'fixit@rms.com'),
(1, 'Projector bulb replacement', 'HIGH', 'PENDING', NULL);
