/*
  # Update YouTube video URLs to use youtube-nocookie.com
  
  1. Changes
    - Updates all YouTube URLs to use privacy-enhanced mode via youtube-nocookie.com
    - This helps address security restrictions and connectivity issues
*/

-- Update existing YouTube video URLs to use youtube-nocookie.com
UPDATE media_items
SET 
  media_url = REPLACE(
    media_url, 
    'youtube.com/watch?v=', 
    'youtube-nocookie.com/embed/'
  )
WHERE media_type = 'video' AND media_url LIKE '%youtube.com/watch?v=%';

-- Update shortened YouTube URLs (youtu.be)
UPDATE media_items
SET 
  media_url = REPLACE(
    REPLACE(media_url, 'youtu.be/', 'youtube-nocookie.com/embed/'),
    'youtube.com/embed/', 
    'youtube-nocookie.com/embed/'
  )
WHERE media_type = 'video' AND (media_url LIKE '%youtu.be/%' OR media_url LIKE '%youtube.com/embed/%');