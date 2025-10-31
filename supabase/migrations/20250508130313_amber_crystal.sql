/*
  # Admin system enhancements
  
  1. New Tables
    - `admin_activity_log` - Tracks all admin actions
    - `calendar_event_types` - Categories for calendar events
    
  2. Changes to Existing Tables
    - Add `event_type_id` to events table
    - Add `camp_id` to events table
    
  3. Functions & Triggers
    - Create `log_admin_activity` function
    - Add triggers to log changes to key tables
*/

-- Create admin_activity_log table
CREATE TABLE IF NOT EXISTS admin_activity_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL REFERENCES admin_users(id),
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  details jsonb,
  ip_address text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on admin_activity_log
ALTER TABLE admin_activity_log ENABLE ROW LEVEL SECURITY;

-- Check if policy exists before creating it
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'admin_activity_log' AND policyname = 'Admins can view activity logs'
  ) THEN
    CREATE POLICY "Admins can view activity logs"
      ON admin_activity_log
      FOR SELECT
      TO authenticated
      USING (EXISTS (SELECT 1 FROM admin_users WHERE user_id = auth.uid()));
  END IF;
END $$;

-- Create calendar_event_types table
CREATE TABLE IF NOT EXISTS calendar_event_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  color text NOT NULL,
  description text,
  icon text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on calendar_event_types
ALTER TABLE calendar_event_types ENABLE ROW LEVEL SECURITY;

-- Check if policy exists before creating it
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'calendar_event_types' AND policyname = 'Anyone can view event types'
  ) THEN
    CREATE POLICY "Anyone can view event types"
      ON calendar_event_types
      FOR SELECT
      TO authenticated
      USING (true);
  END IF;
END $$;

-- Add event_type_id to events if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'events' 
    AND column_name = 'event_type_id'
  ) THEN
    ALTER TABLE events ADD COLUMN event_type_id uuid REFERENCES calendar_event_types(id);
  END IF;
END $$;

-- Add camp_id to events if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'events' 
    AND column_name = 'camp_id'
  ) THEN
    ALTER TABLE events ADD COLUMN camp_id uuid REFERENCES camps(id);
    
    -- Add comment to column
    COMMENT ON COLUMN events.camp_id IS 'Reference to the camp this event belongs to';
  END IF;
END $$;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS events_event_type_id_idx ON events(event_type_id);
CREATE INDEX IF NOT EXISTS events_camp_id_idx ON events(camp_id);

-- Insert default event types
INSERT INTO calendar_event_types (id, name, color, description, icon)
VALUES 
  ('11111111-1111-1111-1111-111111111111', 'General', '#3b82f6', 'Regular events', 'calendar'),
  ('22222222-2222-2222-2222-222222222222', 'Sports', '#10b981', 'Sports and physical activities', 'activity'),
  ('33333333-3333-3333-3333-333333333333', 'Academic', '#f59e0b', 'Classes and academic activities', 'book'),
  ('44444444-4444-4444-4444-444444444444', 'Special', '#ef4444', 'Special events and celebrations', 'star'),
  ('55555555-5555-5555-5555-555555555555', 'Meal', '#8b5cf6', 'Breakfast, lunch, and dinner', 'utensils')
ON CONFLICT (id) DO NOTHING;

-- Check if function exists and drop it to recreate
DROP FUNCTION IF EXISTS log_admin_activity();

-- Create function to log admin activity
CREATE OR REPLACE FUNCTION log_admin_activity()
RETURNS TRIGGER AS $$
DECLARE
  admin_id uuid;
BEGIN
  -- Get admin_id from admin_users table
  SELECT id INTO admin_id FROM admin_users WHERE user_id = auth.uid();
  
  IF admin_id IS NULL THEN
    RETURN NEW;
  END IF;

  -- Insert log entry
  INSERT INTO admin_activity_log (
    admin_id,
    action,
    entity_type,
    entity_id,
    details,
    ip_address
  )
  VALUES (
    admin_id,
    TG_OP,  -- TRIGGER OPERATION (INSERT, UPDATE, DELETE)
    TG_TABLE_NAME,
    CASE
      WHEN TG_OP = 'DELETE' THEN OLD.id
      ELSE NEW.id
    END,
    CASE
      WHEN TG_OP = 'INSERT' THEN jsonb_build_object('new_data', to_jsonb(NEW))
      WHEN TG_OP = 'UPDATE' THEN jsonb_build_object('old_data', to_jsonb(OLD), 'new_data', to_jsonb(NEW))
      WHEN TG_OP = 'DELETE' THEN jsonb_build_object('old_data', to_jsonb(OLD))
      ELSE NULL
    END,
    NULL  -- IP address would be captured by the application and passed to the function
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop triggers if they already exist
DROP TRIGGER IF EXISTS log_camps_activity ON camps;
DROP TRIGGER IF EXISTS log_students_activity ON students;
DROP TRIGGER IF EXISTS log_activities_activity ON activities;
DROP TRIGGER IF EXISTS log_events_activity ON events;

-- Add triggers for activity logging on key tables
CREATE TRIGGER log_camps_activity
AFTER INSERT OR UPDATE OR DELETE ON camps
FOR EACH ROW EXECUTE FUNCTION log_admin_activity();

CREATE TRIGGER log_students_activity
AFTER INSERT OR UPDATE OR DELETE ON students
FOR EACH ROW EXECUTE FUNCTION log_admin_activity();

CREATE TRIGGER log_activities_activity
AFTER INSERT OR UPDATE OR DELETE ON activities
FOR EACH ROW EXECUTE FUNCTION log_admin_activity();

CREATE TRIGGER log_events_activity
AFTER INSERT OR UPDATE OR DELETE ON events
FOR EACH ROW EXECUTE FUNCTION log_admin_activity();