/*
  # Create students table
  
  1. New Tables
    - `students` table with fields:
      - `id` (uuid, primary key)
      - `parent_id` (uuid, foreign key to auth.users)
      - `name` (text)
      - `grade` (integer)
      - `created_at` (timestamp)
  
  2. Security
    - Enable RLS on `students` table
    - Add policy for authenticated users to read/write their own students
*/

CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid NOT NULL,
  name text NOT NULL,
  grade integer,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE students ENABLE ROW LEVEL SECURITY;

-- Policy to allow users to select their own students
CREATE POLICY "Users can view their own students"
  ON students
  FOR SELECT
  TO authenticated
  USING (auth.uid() = parent_id);

-- Policy to allow users to insert their own students
CREATE POLICY "Users can insert their own students"
  ON students
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = parent_id);

-- Policy to allow users to update their own students
CREATE POLICY "Users can update their own students"
  ON students
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = parent_id);

-- Policy to allow users to delete their own students
CREATE POLICY "Users can delete their own students"
  ON students
  FOR DELETE
  TO authenticated
  USING (auth.uid() = parent_id);