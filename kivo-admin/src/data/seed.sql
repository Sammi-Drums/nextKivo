-- ============================================================
-- KIVO RIDES — Seed Data
-- Run this in Supabase SQL Editor AFTER the schema migration.
--
-- IMPORTANT: Replace 'YOUR_AUTH_USER_UUID_HERE' below with
-- the actual UUID from Authentication → Users in your Supabase dashboard.
-- It looks like: a1b2c3d4-e5f6-7890-abcd-ef1234567890
-- ============================================================

-- 1. Insert into users table (linked to Supabase Auth)
INSERT INTO users (id, username, password_hash, email, role, status)
VALUES (
  'YOUR_AUTH_USER_UUID_HERE',      -- ← REPLACE THIS with your auth user's UUID
  'admin',
  'managed_by_supabase_auth',       -- password is handled by Supabase Auth, not this table
  'admin@kivorides.com',            -- ← REPLACE with the email you used in Auth
  'super_admin',
  'active'
);

-- 2. Create the admin profile
INSERT INTO admins (user_id, full_name, position)
VALUES (
  'YOUR_AUTH_USER_UUID_HERE',      -- ← Same UUID as above
  'Admin',                          -- ← Change to your actual name
  'Super Administrator'
);

-- 3. Seed cities
INSERT INTO cities (city_name) VALUES
  ('Bamenda'),
  ('Douala'),
  ('Yaoundé'),
  ('Bafoussam'),
  ('Garoua'),
  ('Buea'),
  ('Maroua'),
  ('Kumba'),
  ('Bertoua'),
  ('Ngaoundéré');
