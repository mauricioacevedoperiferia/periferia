-- ============================================================
-- Periferia Social Network - Database Seed Script
-- ============================================================
-- This script creates the database schema, stored procedures,
-- and inserts predefined test users with sample publications.
--
-- Usage:
--   psql -U periferia -d periferia_social -f seed.sql
--
-- NOTE: When using docker-compose, this runs automatically
-- via the SeederService on first startup. This script is
-- provided as a standalone alternative for manual setup.
-- ============================================================

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- 1. TABLE CREATION
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    "firstName" VARCHAR(255) NOT NULL,
    "lastName" VARCHAR(255) NOT NULL,
    alias VARCHAR(255),
    "birthDate" DATE,
    "createdAt" TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS publications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    message TEXT NOT NULL,
    "publicationDate" TIMESTAMP DEFAULT NOW(),
    "userId" UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS likes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "userId" UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    "publicationId" UUID NOT NULL REFERENCES publications(id) ON DELETE CASCADE,
    "createdAt" TIMESTAMP DEFAULT NOW(),
    UNIQUE ("userId", "publicationId")
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_publications_user ON publications("userId");
CREATE INDEX IF NOT EXISTS idx_likes_publication ON likes("publicationId");
CREATE INDEX IF NOT EXISTS idx_likes_user ON likes("userId");

-- ============================================================
-- 2. PL/SQL STORED PROCEDURES
-- ============================================================

-- Procedure 1: Get publication stats (total likes + whether a user liked it)
CREATE OR REPLACE FUNCTION get_publication_stats(p_publication_id UUID, p_user_id UUID)
RETURNS TABLE(total_likes BIGINT, user_has_liked BOOLEAN) AS $$
BEGIN
    RETURN QUERY
    SELECT
        (SELECT COUNT(*)::BIGINT FROM likes WHERE likes."publicationId" = p_publication_id) AS total_likes,
        (SELECT EXISTS(
            SELECT 1 FROM likes
            WHERE likes."publicationId" = p_publication_id AND likes."userId" = p_user_id
        )) AS user_has_liked;
END;
$$ LANGUAGE plpgsql;

-- Procedure 2: Toggle like (add or remove) and return updated count
CREATE OR REPLACE FUNCTION toggle_like(p_user_id UUID, p_publication_id UUID)
RETURNS TABLE(action TEXT, total_likes BIGINT) AS $$
DECLARE
    v_existing_id UUID;
BEGIN
    SELECT id INTO v_existing_id FROM likes
    WHERE likes."userId" = p_user_id AND likes."publicationId" = p_publication_id;

    IF v_existing_id IS NOT NULL THEN
        DELETE FROM likes WHERE id = v_existing_id;
        action := 'removed';
    ELSE
        INSERT INTO likes (id, "userId", "publicationId", "createdAt")
        VALUES (gen_random_uuid(), p_user_id, p_publication_id, NOW());
        action := 'added';
    END IF;

    total_likes := (SELECT COUNT(*)::BIGINT FROM likes WHERE likes."publicationId" = p_publication_id);
    RETURN NEXT;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 3. PREDEFINED USERS (password: password123 for all)
-- ============================================================
-- Passwords are hashed with bcryptjs (10 salt rounds)
-- Hash of 'password123': $2b$10$WsPmZJVsfq6A84qySpz7N.ywDan2ccvB0srB6aXLQvs6zCRUYUelu

INSERT INTO users (username, password, "firstName", "lastName", alias, "birthDate") VALUES
    ('johndoe',  '$2b$10$WsPmZJVsfq6A84qySpz7N.ywDan2ccvB0srB6aXLQvs6zCRUYUelu', 'John',   'Doe',      'jdoe',    '1990-05-15'),
    ('janedoe',  '$2b$10$WsPmZJVsfq6A84qySpz7N.ywDan2ccvB0srB6aXLQvs6zCRUYUelu', 'Jane',   'Doe',      'jane',    '1992-08-22'),
    ('carlosm',  '$2b$10$WsPmZJVsfq6A84qySpz7N.ywDan2ccvB0srB6aXLQvs6zCRUYUelu', 'Carlos', 'Martinez', 'charlie', '1988-03-10'),
    ('mariag',   '$2b$10$WsPmZJVsfq6A84qySpz7N.ywDan2ccvB0srB6aXLQvs6zCRUYUelu', 'Maria',  'Garcia',   'mari',    '1995-11-30'),
    ('devuser',  '$2b$10$WsPmZJVsfq6A84qySpz7N.ywDan2ccvB0srB6aXLQvs6zCRUYUelu', 'Dev',    'User',     'dev',     '1993-07-04')
ON CONFLICT (username) DO NOTHING;

-- ============================================================
-- 4. SAMPLE PUBLICATIONS
-- ============================================================

INSERT INTO publications (message, "userId")
SELECT 'Hello everyone! Excited to be part of this social network.', id FROM users WHERE username = 'johndoe';

INSERT INTO publications (message, "userId")
SELECT 'Just joined! Looking forward to connecting with you all.', id FROM users WHERE username = 'janedoe';

INSERT INTO publications (message, "userId")
SELECT 'Greetings from Colombia! Happy to be here.', id FROM users WHERE username = 'carlosm';

INSERT INTO publications (message, "userId")
SELECT 'First post! This platform looks amazing.', id FROM users WHERE username = 'mariag';

INSERT INTO publications (message, "userId")
SELECT 'Testing the social network. Everything works great!', id FROM users WHERE username = 'devuser';

-- ============================================================
-- Verification queries
-- ============================================================
-- SELECT username, "firstName", "lastName", alias FROM users;
-- SELECT u.username, p.message FROM publications p JOIN users u ON p."userId" = u.id;
-- SELECT * FROM get_publication_stats('<pub-id>', '<user-id>');
-- SELECT * FROM toggle_like('<user-id>', '<pub-id>');
