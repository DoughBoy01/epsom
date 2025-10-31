/*
  # Update wellness report policies
  
  1. Changes
    - Update RLS policies for wellness_reports table to use parent_id
    - Ensure policies check for student ownership through parent_id
    - Replace existing policies with corrected versions
  
  2. Security
    - Policies ensure parents can only access wellness reports for their own students
    - All CRUD operations are properly restricted by parent_id
*/

DO $$ 
BEGIN
  -- Drop existing policies if they exist
  DROP POLICY IF EXISTS "Users can view wellness reports for their students" ON wellness_reports;
  DROP POLICY IF EXISTS "Users can insert wellness reports for their students" ON wellness_reports;
  DROP POLICY IF EXISTS "Users can update wellness reports for their students" ON wellness_reports;
  DROP POLICY IF EXISTS "Users can delete wellness reports for their students" ON wellness_reports;
  
  -- Create new policies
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
END $$;