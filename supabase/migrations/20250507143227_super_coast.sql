/*
  # Admin system setup
  
  1. Changes to Existing Tables
    - Add location, capacity, and archived fields to camps table
    
  2. New Tables
    - Create admin_users table to track admin permissions
    
  3. Functions
    - Add is_admin function to check administrative privileges
    - Add development_mode function for testing
*/

-- Add new columns to camps table
ALTER TABLE camps ADD COLUMN IF NOT EXISTS location text;
ALTER TABLE camps ADD COLUMN IF NOT EXISTS capacity integer;
ALTER TABLE camps ADD COLUMN IF NOT EXISTS archived boolean DEFAULT false;

-- Create admin_users table
CREATE TABLE IF NOT EXISTS admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'admin',
  created_at timestamptz DEFAULT now(),
  
  -- Each user can only have one admin record
  CONSTRAINT user_id_unique UNIQUE (user_id)
);

-- Enable RLS on admin_users table
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;

-- Create policies for admin_users
CREATE POLICY "Admins can view admin users"
  ON admin_users
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM admin_users a
      WHERE a.user_id = auth.uid()
    )
  );

-- Create function to check if user is an admin
CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM admin_users
    WHERE user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create function to check if development mode should be enabled
-- This function can be used in the app to bypass admin checks during development
CREATE OR REPLACE FUNCTION is_development_mode()
RETURNS BOOLEAN AS $$
BEGIN
  -- In production, you would set this to FALSE
  RETURN TRUE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Note: Instead of inserting a placeholder admin user, 
-- the application will use is_development_mode() function to allow
-- admin access during development