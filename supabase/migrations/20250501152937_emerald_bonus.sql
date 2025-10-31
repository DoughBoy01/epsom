/*
  # Create media_items table
  
  1. New Tables
    - `media_items` table with fields:
      - `id` (uuid, primary key)
      - `title` (text, not null)
      - `description` (text, nullable)
      - `media_type` (text, not null) - One of 'image', 'video', or '360'
      - `media_url` (text, not null)
      - `thumbnail_url` (text, not null)
      - `location` (text, nullable)
      - `capture_date` (timestamp with time zone, not null)
      - `camp_id` (uuid, reference to camps table)
      - `created_at` (timestamp with time zone)
  
  2. Changes to Existing Tables
    - None
    
  3. Security
    - Enable RLS on `media_items` table
    - Add policies for authenticated users to view media items
    - Add sample data
*/

-- Create media_items table
CREATE TABLE IF NOT EXISTS media_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  media_type text NOT NULL CHECK (media_type IN ('image', 'video', '360')),
  media_url text NOT NULL,
  thumbnail_url text NOT NULL,
  location text,
  capture_date timestamptz NOT NULL,
  camp_id uuid REFERENCES camps(id),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE media_items ENABLE ROW LEVEL SECURITY;

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS media_items_camp_id_idx ON media_items(camp_id);

-- Create policy for viewing media items
CREATE POLICY "Anyone can view media items"
  ON media_items
  FOR SELECT
  TO authenticated
  USING (true);

-- Insert sample data
INSERT INTO media_items (title, description, media_type, media_url, thumbnail_url, location, capture_date, camp_id)
VALUES 
  -- Summer Sports Camp (camp_id: 11111111-1111-1111-1111-111111111111)
  ('Swimming Competition', 'Students participated in our annual swimming competition', 'image', 'https://images.pexels.com/photos/1076886/pexels-photo-1076886.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'https://images.pexels.com/photos/1076886/pexels-photo-1076886.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'Swimming Pool', NOW() - INTERVAL '2 days', '11111111-1111-1111-1111-111111111111'),
  
  ('Football Match Highlights', 'Highlights from the inter-camp football tournament', 'video', 'https://example.com/video/football-match.mp4', 'https://images.pexels.com/photos/3148452/pexels-photo-3148452.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'Main Field', NOW() - INTERVAL '3 days', '11111111-1111-1111-1111-111111111111'),
  
  ('Tennis Court Panorama', 'A 360° view of our professional tennis courts', '360', 'https://example.com/360/tennis-courts.jpg', 'https://images.pexels.com/photos/2403641/pexels-photo-2403641.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'Tennis Courts', NOW() - INTERVAL '4 days', '11111111-1111-1111-1111-111111111111'),
  
  ('Team Building Activities', 'Students engaging in team building exercises', 'image', 'https://images.pexels.com/photos/3771836/pexels-photo-3771836.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'https://images.pexels.com/photos/3771836/pexels-photo-3771836.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'Recreation Hall', NOW() - INTERVAL '1 day', '11111111-1111-1111-1111-111111111111'),
  
  ('Swimming Techniques', 'Instructor demonstrating advanced swimming techniques', 'video', 'https://example.com/video/swimming-techniques.mp4', 'https://images.pexels.com/photos/73760/swimming-swimmer-female-race-73760.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'Swimming Pool', NOW() - INTERVAL '5 days', '11111111-1111-1111-1111-111111111111'),
  
  -- Academic Excellence Camp (camp_id: 22222222-2222-2222-2222-222222222222)
  ('Math Olympiad Preparation', 'Students practicing for the upcoming Math Olympiad', 'image', 'https://images.pexels.com/photos/6238297/pexels-photo-6238297.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'https://images.pexels.com/photos/6238297/pexels-photo-6238297.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'Classroom A', NOW() - INTERVAL '2 days', '22222222-2222-2222-2222-222222222222'),
  
  ('Science Experiment Demo', 'Exciting chemistry experiment with our science instructor', 'video', 'https://example.com/video/science-experiment.mp4', 'https://images.pexels.com/photos/8019311/pexels-photo-8019311.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'Science Lab', NOW() - INTERVAL '3 days', '22222222-2222-2222-2222-222222222222'),
  
  ('Computer Lab Tour', 'A 360° tour of our state-of-the-art computer lab', '360', 'https://example.com/360/computer-lab.jpg', 'https://images.pexels.com/photos/4050315/pexels-photo-4050315.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'Computer Lab', NOW() - INTERVAL '4 days', '22222222-2222-2222-2222-222222222222'),
  
  ('Debate Competition', 'Students showing their debating skills on current affairs', 'image', 'https://images.pexels.com/photos/6146970/pexels-photo-6146970.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'https://images.pexels.com/photos/6146970/pexels-photo-6146970.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'Lecture Hall', NOW() - INTERVAL '1 day', '22222222-2222-2222-2222-222222222222'),
  
  ('Robotics Workshop', 'Students building and programming robots', 'video', 'https://example.com/video/robotics-workshop.mp4', 'https://images.pexels.com/photos/2599244/pexels-photo-2599244.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'Technology Lab', NOW() - INTERVAL '5 days', '22222222-2222-2222-2222-222222222222'),
  
  -- Arts and Performance Camp (camp_id: 33333333-3333-3333-3333-333333333333)
  ('Painting Workshop', 'Students learning advanced acrylic painting techniques', 'image', 'https://images.pexels.com/photos/8612043/pexels-photo-8612043.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'https://images.pexels.com/photos/8612043/pexels-photo-8612043.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'Art Studio', NOW() - INTERVAL '2 days', '33333333-3333-3333-3333-333333333333'),
  
  ('Drama Performance', 'Highlights from our end-of-week drama performance', 'video', 'https://example.com/video/drama-performance.mp4', 'https://images.pexels.com/photos/5589438/pexels-photo-5589438.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'Auditorium', NOW() - INTERVAL '3 days', '33333333-3333-3333-3333-333333333333'),
  
  ('Auditorium Virtual Tour', 'Explore our auditorium in 360 degrees', '360', 'https://example.com/360/auditorium.jpg', 'https://images.pexels.com/photos/109669/pexels-photo-109669.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'Auditorium', NOW() - INTERVAL '4 days', '33333333-3333-3333-3333-333333333333'),
  
  ('Music Performance', 'Our talented students performing in the music recital', 'image', 'https://images.pexels.com/photos/4087400/pexels-photo-4087400.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'https://images.pexels.com/photos/4087400/pexels-photo-4087400.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'Music Room', NOW() - INTERVAL '1 day', '33333333-3333-3333-3333-333333333333'),
  
  ('Dance Showcase', 'Contemporary dance performance by our dance troupe', 'video', 'https://example.com/video/dance-showcase.mp4', 'https://images.pexels.com/photos/7005452/pexels-photo-7005452.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', 'Dance Studio', NOW() - INTERVAL '5 days', '33333333-3333-3333-3333-333333333333')
ON CONFLICT DO NOTHING;