-- Contact Manager Database Schema
-- Run this script to create the database and contacts table

-- Create the database
CREATE DATABASE IF NOT EXISTS contact_db;

-- Use the database
USE contact_db;

-- Create the contacts table
CREATE TABLE IF NOT EXISTS contacts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert some sample data (optional)
INSERT INTO contacts (name, email, phone) VALUES
    ('John Doe', 'john.doe@email.com', '555-0101'),
    ('Jane Smith', 'jane.smith@email.com', '555-0102'),
    ('Bob Johnson', 'bob.johnson@email.com', '555-0103');
