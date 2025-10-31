/*
  # Add sample activities for each camp
  
  1. Changes
    - Add sample activities for each camp
    - Activities span current and future dates
*/

-- Add sample activities for each camp
INSERT INTO activities (title, description, location, start_time, end_time, image_url, camp_id)
VALUES 
  -- Camp 1: Summer Sports Camp activities
  ('Morning Swimming', 'Swimming lessons for beginners', 'Swimming Pool', NOW(), NOW() + INTERVAL '2 hours', 'https://images.pexels.com/photos/1076886/pexels-photo-1076886.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', '11111111-1111-1111-1111-111111111111'),
  ('Soccer Practice', 'Soccer fundamentals and team play', 'Main Field', NOW() + INTERVAL '3 hours', NOW() + INTERVAL '5 hours', 'https://images.pexels.com/photos/3148452/pexels-photo-3148452.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', '11111111-1111-1111-1111-111111111111'),
  ('Tennis Workshop', 'Tennis skills and techniques', 'Tennis Courts', NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day 2 hours', 'https://images.pexels.com/photos/2403641/pexels-photo-2403641.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', '11111111-1111-1111-1111-111111111111'),
  ('Team Building Games', 'Fun activities to build teamwork', 'Recreation Hall', NOW() + INTERVAL '1 day 3 hours', NOW() + INTERVAL '1 day 5 hours', 'https://images.pexels.com/photos/3771836/pexels-photo-3771836.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', '11111111-1111-1111-1111-111111111111'),
  
  -- Camp 2: Academic Excellence activities
  ('Math Olympiad Prep', 'Preparation for mathematics competitions', 'Classroom A', NOW(), NOW() + INTERVAL '2 hours', 'https://images.pexels.com/photos/6238297/pexels-photo-6238297.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', '22222222-2222-2222-2222-222222222222'),
  ('Science Experiments', 'Hands-on science experiments', 'Science Lab', NOW() + INTERVAL '3 hours', NOW() + INTERVAL '5 hours', 'https://images.pexels.com/photos/8019311/pexels-photo-8019311.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', '22222222-2222-2222-2222-222222222222'),
  ('Debate Club', 'Public speaking and debate skills', 'Lecture Hall', NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day 2 hours', 'https://images.pexels.com/photos/6146970/pexels-photo-6146970.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', '22222222-2222-2222-2222-222222222222'),
  ('Computer Programming', 'Introduction to coding', 'Computer Lab', NOW() + INTERVAL '1 day 3 hours', NOW() + INTERVAL '1 day 5 hours', 'https://images.pexels.com/photos/4050315/pexels-photo-4050315.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', '22222222-2222-2222-2222-222222222222'),
  
  -- Camp 3: Arts and Performance activities
  ('Painting Workshop', 'Acrylic painting techniques', 'Art Studio', NOW(), NOW() + INTERVAL '2 hours', 'https://images.pexels.com/photos/8612043/pexels-photo-8612043.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', '33333333-3333-3333-3333-333333333333'),
  ('Drama Practice', 'Acting and stage performance', 'Auditorium', NOW() + INTERVAL '3 hours', NOW() + INTERVAL '5 hours', 'https://images.pexels.com/photos/5589438/pexels-photo-5589438.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', '33333333-3333-3333-3333-333333333333'),
  ('Music Theory', 'Understanding basic music theory', 'Music Room', NOW() + INTERVAL '1 day', NOW() + INTERVAL '1 day 2 hours', 'https://images.pexels.com/photos/4087400/pexels-photo-4087400.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', '33333333-3333-3333-3333-333333333333'),
  ('Dance Class', 'Contemporary dance techniques', 'Dance Studio', NOW() + INTERVAL '1 day 3 hours', NOW() + INTERVAL '1 day 5 hours', 'https://images.pexels.com/photos/7005452/pexels-photo-7005452.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1', '33333333-3333-3333-3333-333333333333')

ON CONFLICT DO NOTHING;