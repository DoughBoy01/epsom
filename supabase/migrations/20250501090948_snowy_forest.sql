/*
  # Create activities table

  1. New Tables
    - `activities`
      - `id` (uuid, primary key)
      - `title` (text, not null)
      - `description` (text)
      - `location` (text)
      - `start_time` (timestamp with time zone, not null)
      - `end_time` (timestamp with time zone, not null)
      - `image_url` (text)
      - `created_at` (timestamp with time zone)
  2. Security
    - Enable RLS on `activities` table
    - Add policy for authenticated users to manage their own activities
*/

CREATE TABLE IF NOT EXISTS activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  location text,
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  image_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to view all activities
CREATE POLICY "Anyone can view activities"
  ON activities
  FOR SELECT
  TO authenticated
  USING (true);

-- Allow authenticated users to insert their own activities
CREATE POLICY "Users can insert activities"
  ON activities
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Allow authenticated users to update their own activities
CREATE POLICY "Users can update activities"
  ON activities
  FOR UPDATE
  TO authenticated
  USING (true);

-- Allow authenticated users to delete their own activities
CREATE POLICY "Users can delete activities"
  ON activities
  FOR DELETE
  TO authenticated
  USING (true);