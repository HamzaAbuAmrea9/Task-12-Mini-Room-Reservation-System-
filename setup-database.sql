-- Room Reservation System Database Setup
-- Run this script to set up the MySQL database

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS room_reservation;

-- Use the database
USE room_reservation;

-- Grant privileges (replace 'root' and 'password' with your actual credentials)
-- GRANT ALL PRIVILEGES ON room_reservation.* TO 'root'@'localhost';
-- FLUSH PRIVILEGES;

-- The database is now ready for Prisma migrations
-- Run: npm run prisma:migrate
