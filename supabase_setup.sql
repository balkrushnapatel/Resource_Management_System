-- ============================================================
-- Supabase / PostgreSQL Setup for Resource Management System
-- Run this in: Supabase Dashboard > SQL Editor
-- URL: https://supabase.com/dashboard/project/utamdpjmhadfyhmlndfy/sql/new
-- ============================================================
-- NOTE: If you previously ran setup_database.sql (MySQL version),
-- the tables already exist with lowercase names. You only need to
-- run the INSERT (seed data) section below if tables are empty.
-- ============================================================

-- Drop existing tables if you want a clean slate (comment out if tables exist & have data)
-- DROP TABLE IF EXISTS maintenancetask CASCADE;
-- DROP TABLE IF EXISTS booking CASCADE;
-- DROP TABLE IF EXISTS cupboard CASCADE;
-- DROP TABLE IF EXISTS facility CASCADE;
-- DROP TABLE IF EXISTS resource CASCADE;
-- DROP TABLE IF EXISTS "user" CASCADE;

-- ============================================================
-- TABLE CREATION (skip if tables already exist)
-- ============================================================

CREATE TABLE IF NOT EXISTS "user" (
  id         SERIAL PRIMARY KEY,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL UNIQUE,
  password   TEXT NOT NULL,
  role       TEXT NOT NULL DEFAULT 'USER',
  createdat  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS resource (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  type        TEXT NOT NULL,
  building    TEXT NOT NULL,
  floor       INTEGER,
  capacity    INTEGER,
  status      TEXT NOT NULL DEFAULT 'AVAILABLE',
  description TEXT
);

CREATE TABLE IF NOT EXISTS facility (
  id         SERIAL PRIMARY KEY,
  name       TEXT NOT NULL,
  detail     TEXT,
  resourceid INTEGER REFERENCES resource(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cupboard (
  id         SERIAL PRIMARY KEY,
  name       TEXT NOT NULL,
  detail     TEXT,
  resourceid INTEGER REFERENCES resource(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS booking (
  id         SERIAL PRIMARY KEY,
  userid     INTEGER REFERENCES "user"(id),
  resourceid INTEGER REFERENCES resource(id),
  starttime  TIMESTAMP NOT NULL,
  endtime    TIMESTAMP NOT NULL,
  purpose    TEXT,
  status     TEXT NOT NULL DEFAULT 'PENDING',
  createdat  TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS maintenancetask (
  id            SERIAL PRIMARY KEY,
  resourceid    INTEGER REFERENCES resource(id),
  description   TEXT NOT NULL,
  priority      TEXT NOT NULL DEFAULT 'MEDIUM',
  status        TEXT NOT NULL DEFAULT 'PENDING',
  scheduleddate TIMESTAMP,
  assignedto    TEXT,
  createdat     TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ============================================================
-- SEED DATA (only run if tables are empty)
-- ============================================================

INSERT INTO "user" (name, email, password, role) VALUES
('Admin User',       'admin@rms.com',   'admin123',   'ADMIN'),
('Faculty Member',   'faculty@rms.com', 'user123',    'APPROVER'),
('Maintenance Staff','fixit@rms.com',   'fix123',     'MAINTENANCE'),
('Student User',     'student@rms.com', 'student123', 'USER')
ON CONFLICT (email) DO NOTHING;

INSERT INTO resource (name, type, building, floor, capacity, status, description) VALUES
('Lecture Hall 101', 'Classroom',    'Science Block', 1, 60,  'AVAILABLE',   'Main lecture hall for physics and chemistry classes.'),
('Main Auditorium',  'Auditorium',   'Admin Block',   0, 300, 'OCCUPIED',    'Large auditorium for events and seminars.'),
('Computer Lab A',   'Lab',          'Tech Hub',      2, 30,  'AVAILABLE',   'High-performance computing lab.'),
('Conference Room B','Meeting Room', 'Admin Block',   2, 12,  'MAINTENANCE', 'Executive meeting room.'),
('Chemistry Lab',    'Lab',          'Science Block', 2, 25,  'AVAILABLE',   'Fully equipped chemistry experimentation lab.'),
('Seminar Hall',     'Hall',         'Library',       1, 100, 'OCCUPIED',    'Quiet hall for seminars and reading sessions.')
ON CONFLICT DO NOTHING;

INSERT INTO facility (name, detail, resourceid) VALUES
('Projector',    'HD 4K Projector',    1),
('Sound System', 'Dolby Surround',     1),
('AC',           'Central HVAC',       1),
('Whiteboard',   'Large Magnetic',     2),
('Computers',    '30x Dell PCs',       3),
('Video Conf',   'Polycom System',     4)
ON CONFLICT DO NOTHING;

INSERT INTO booking (userid, resourceid, starttime, endtime, purpose, status) VALUES
(4, 1, '2026-02-01 10:00:00', '2026-02-01 12:00:00', 'Study Group',    'PENDING'),
(2, 2, '2026-02-02 14:00:00', '2026-02-02 16:00:00', 'Practical Exam', 'APPROVED'),
(2, 3, '2026-01-28 09:00:00', '2026-01-28 11:00:00', 'Coding Workshop','COMPLETED'),
(4, 4, '2026-01-30 15:00:00', '2026-01-30 16:00:00', 'Club Meeting',   'REJECTED')
ON CONFLICT DO NOTHING;

INSERT INTO maintenancetask (resourceid, description, priority, status, assignedto) VALUES
(4, 'Fix broken chair',             'MEDIUM', 'IN_PROGRESS', 'fixit@rms.com'),
(1, 'Projector bulb replacement',   'HIGH',   'PENDING',     NULL)
ON CONFLICT DO NOTHING;
