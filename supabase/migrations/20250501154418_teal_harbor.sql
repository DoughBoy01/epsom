/*
  # Add YouTube videos to media_items
  
  1. Changes
    - Add sample YouTube videos to the media_items table
    - Ensure each camp has at least one YouTube video
*/

-- Add YouTube videos for each camp
INSERT INTO media_items (title, description, media_type, media_url, thumbnail_url, location, capture_date, camp_id)
VALUES 
  -- Summer Sports Camp (camp_id: 11111111-1111-1111-1111-111111111111)
  ('Swimming Technique Masterclass', 'Professional swimming coach explains advanced techniques', 'video', 'https://www.youtube.com/watch?v=T1PoWnmIjgY', 'https://img.youtube.com/vi/T1PoWnmIjgY/hqdefault.jpg', 'Swimming Pool', NOW() - INTERVAL '6 days', '11111111-1111-1111-1111-111111111111'),
  
  ('Soccer Skills Training', 'Students learning professional soccer skills and drills', 'video', 'https://www.youtube.com/watch?v=tL9HX5O9jQc', 'https://img.youtube.com/vi/tL9HX5O9jQc/hqdefault.jpg', 'Main Field', NOW() - INTERVAL '7 days', '11111111-1111-1111-1111-111111111111'),
  
  -- Academic Excellence Camp (camp_id: 22222222-2222-2222-2222-222222222222)
  ('Introduction to Robotics', 'Learn the basics of robotics and programming', 'video', 'https://www.youtube.com/watch?v=LfctSRdxWbM', 'https://img.youtube.com/vi/LfctSRdxWbM/hqdefault.jpg', 'Tech Lab', NOW() - INTERVAL '6 days', '22222222-2222-2222-2222-222222222222'),
  
  ('Chemistry Experiment Demo', 'Exciting chemical reactions demonstrated by our science team', 'video', 'https://www.youtube.com/watch?v=BqeWpywDuiY', 'https://img.youtube.com/vi/BqeWpywDuiY/hqdefault.jpg', 'Science Lab', NOW() - INTERVAL '7 days', '22222222-2222-2222-2222-222222222222'),
  
  -- Arts and Performance Camp (camp_id: 33333333-3333-3333-3333-333333333333)
  ('Piano Performance Highlights', 'Students showcase their piano skills in our annual recital', 'video', 'https://www.youtube.com/watch?v=CvFH_6DNRCY', 'https://img.youtube.com/vi/CvFH_6DNRCY/hqdefault.jpg', 'Music Room', NOW() - INTERVAL '6 days', '33333333-3333-3333-3333-333333333333'),
  
  ('Art Techniques Tutorial', 'Learn advanced painting techniques with our art instructor', 'video', 'https://www.youtube.com/watch?v=JGArxIwLWug', 'https://img.youtube.com/vi/JGArxIwLWug/hqdefault.jpg', 'Art Studio', NOW() - INTERVAL '7 days', '33333333-3333-3333-3333-333333333333')
ON CONFLICT DO NOTHING;