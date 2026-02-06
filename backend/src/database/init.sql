-- Periferia Social Network - Database Initialization
-- This file is executed automatically when the PostgreSQL container starts for the first time

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Note: Tables are created automatically by TypeORM synchronize
-- Stored procedures are created by the application on startup

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE periferia_social TO periferia;
