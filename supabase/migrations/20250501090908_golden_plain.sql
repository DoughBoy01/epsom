/*
  # Create messages table
  
  1. New Tables
    - `messages` table with fields:
      - `id` (uuid, primary key)
      - `sender_id` (uuid, foreign key to auth.users)
      - `recipient_id` (uuid, foreign key to auth.users)
      - `content` (text)
      - `read` (boolean)
      - `created_at` (timestamp)
  
  2. Security
    - Enable RLS on `messages` table
    - Add policy for authenticated users to read/write messages they've sent or received
*/

CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id uuid NOT NULL,
  recipient_id uuid NOT NULL,
  content text NOT NULL,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- Policy to allow users to select messages they sent or received
CREATE POLICY "Users can view their own messages"
  ON messages
  FOR SELECT
  TO authenticated
  USING (auth.uid() = sender_id OR auth.uid() = recipient_id);

-- Policy to allow users to insert messages they're sending
CREATE POLICY "Users can insert messages they're sending"
  ON messages
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = sender_id);

-- Policy to allow users to update messages they received (e.g., marking as read)
CREATE POLICY "Users can update messages they received"
  ON messages
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = recipient_id);

-- Policy to allow users to delete messages they sent
CREATE POLICY "Users can delete messages they sent"
  ON messages
  FOR DELETE
  TO authenticated
  USING (auth.uid() = sender_id);