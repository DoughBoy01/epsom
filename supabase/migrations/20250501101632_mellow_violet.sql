/*
  # Add camps table and link students and activities to camps
  
  1. New Tables
    - `camps` table with fields:
      - `id` (uuid, primary key)
      - `name` (text, not null)
      - `description` (text)
      - `start_date` (timestamp)
      - `end_date` (timestamp)
      - `created_at` (timestamp)
  
  2. Changes to Existing Tables
    - Add `camp_id` to `students` table
    - Add `camp_id` to `activities` table
    
  3. Security
    - Enable RLS on `camps` table
    - Add policy for authenticated users to view camps
*/

-- Create camps table
CREATE TABLE IF NOT EXISTS camps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  start_date timestamptz,
  end_date timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on camps table
ALTER TABLE camps ENABLE ROW LEVEL SECURITY;

-- Create policy for viewing camps
CREATE POLICY "Anyone can view camps"
  ON camps
  FOR SELECT
  TO authenticated
  USING (true);

-- Add camp_id to students table
ALTER TABLE students ADD COLUMN IF NOT EXISTS camp_id uuid REFERENCES camps(id);

-- Add camp_id to activities table
ALTER TABLE activities ADD COLUMN IF NOT EXISTS camp_id uuid REFERENCES camps(id);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS students_camp_id_idx ON students(camp_id);
CREATE INDEX IF NOT EXISTS activities_camp_id_idx ON activities(camp_id);

-- Insert some sample camps data
INSERT INTO camps (id, name, description, start_date, end_date)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'Summer Sports Camp', 'Sports and outdoor activities focused camp', '2025-06-15', '2025-07-15'),
  ('22222222-2222-2222-2222-222222222222', 'Academic Excellence', 'Educational enrichment and academic skills', '2025-06-01', '2025-07-01'),
  ('33333333-3333-3333-3333-333333333333', 'Arts and Performance', 'Creative arts, drama, and music', '2025-07-01', '2025-08-01')
ON CONFLICT (id) DO NOTHING;