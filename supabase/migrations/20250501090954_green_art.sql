/*
  # Create wellness_reports table

  1. New Tables
    - `wellness_reports`
      - `id` (uuid, primary key)
      - `student_id` (uuid, references students.id)
      - `date` (timestamp with time zone, not null)
      - `mood` (text, not null)
      - `participation_level` (text, not null)
      - `notes` (text)
      - `created_at` (timestamp with time zone)
  2. Security
    - Enable RLS on `wellness_reports` table
    - Add policies for authenticated users to manage wellness reports for their students
*/

CREATE TABLE IF NOT EXISTS wellness_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES students(id),
  date timestamptz NOT NULL,
  mood text NOT NULL,
  participation_level text NOT NULL,
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE wellness_reports ENABLE ROW LEVEL SECURITY;

-- Allow users to view wellness reports for their own students
CREATE POLICY "Users can view wellness reports for their students"
  ON wellness_reports
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM students
      WHERE students.id = wellness_reports.student_id
      AND students.parent_id = auth.uid()
    )
  );

-- Allow users to insert wellness reports for their own students
CREATE POLICY "Users can insert wellness reports for their students"
  ON wellness_reports
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM students
      WHERE students.id = wellness_reports.student_id
      AND students.parent_id = auth.uid()
    )
  );

-- Allow users to update wellness reports for their own students
CREATE POLICY "Users can update wellness reports for their students"
  ON wellness_reports
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM students
      WHERE students.id = wellness_reports.student_id
      AND students.parent_id = auth.uid()
    )
  );

-- Allow users to delete wellness reports for their own students
CREATE POLICY "Users can delete wellness reports for their students"
  ON wellness_reports
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM students
      WHERE students.id = wellness_reports.student_id
      AND students.parent_id = auth.uid()
    )
  );