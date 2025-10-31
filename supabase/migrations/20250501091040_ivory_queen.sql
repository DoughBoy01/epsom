/*
  # Fix activities and events tables

  1. Tables
    - Recreate `activities` table if not exists
      - `id` (uuid, primary key)
      - `title` (text)
      - `description` (text, nullable)
      - `location` (text, nullable)
      - `start_time` (timestamp with time zone)
      - `end_time` (timestamp with time zone)
      - `image_url` (text, nullable)
      - `created_at` (timestamp with time zone)
    
    - Recreate `events` table if not exists
      - `id` (uuid, primary key)
      - `user_id` (uuid)
      - `title` (text)
      - `description` (text, nullable)
      - `start_time` (timestamp with time zone)
      - `end_time` (timestamp with time zone)
      - `location` (text, nullable)
      - `all_day` (boolean, default false)
      - `created_at` (timestamp with time zone)

  2. Security
    - Ensure RLS is enabled on both tables
    - Add appropriate policies for each table
*/

-- Check if activities table exists, if not create it
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'activities'
  ) THEN
    CREATE TABLE public.activities (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      title text NOT NULL,
      description text,
      location text,
      start_time timestamptz NOT NULL,
      end_time timestamptz NOT NULL,
      image_url text,
      created_at timestamptz DEFAULT now()
    );

    -- Enable RLS
    ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;

    -- Create RLS policies for activities
    CREATE POLICY "Anyone can view activities"
      ON public.activities
      FOR SELECT
      TO authenticated
      USING (true);

    CREATE POLICY "Users can insert activities"
      ON public.activities
      FOR INSERT
      TO authenticated
      WITH CHECK (true);

    CREATE POLICY "Users can update activities"
      ON public.activities
      FOR UPDATE
      TO authenticated
      USING (true);

    CREATE POLICY "Users can delete activities"
      ON public.activities
      FOR DELETE
      TO authenticated
      USING (true);
  END IF;
END $$;

-- Check if events table exists, if not create it
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'events'
  ) THEN
    CREATE TABLE public.events (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id uuid NOT NULL,
      title text NOT NULL,
      description text,
      start_time timestamptz NOT NULL,
      end_time timestamptz NOT NULL,
      location text,
      all_day boolean DEFAULT false,
      created_at timestamptz DEFAULT now()
    );

    -- Enable RLS
    ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

    -- Create RLS policies for events
    CREATE POLICY "Users can view their own events"
      ON public.events
      FOR SELECT
      TO authenticated
      USING (uid() = user_id);

    CREATE POLICY "Users can insert their own events"
      ON public.events
      FOR INSERT
      TO authenticated
      WITH CHECK (uid() = user_id);

    CREATE POLICY "Users can update their own events"
      ON public.events
      FOR UPDATE
      TO authenticated
      USING (uid() = user_id);

    CREATE POLICY "Users can delete their own events"
      ON public.events
      FOR DELETE
      TO authenticated
      USING (uid() = user_id);
  END IF;
END $$;