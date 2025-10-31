import { createClient } from '@supabase/supabase-js';
import type { Database } from '../supabase/types';

// Environment variables will be injected by Vite
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Type check to ensure we have the required environment variables
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables');
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);

// Helper functions for common Supabase operations
export const auth = supabase.auth;

// Types for our database schema
export type Profile = {
  id: string;
  user_id: string;
  full_name: string;
  avatar_url?: string;
  language: string;
  created_at: string;
};

export type Camp = {
  id: string;
  name: string;
  description?: string;
  start_date: string;
  end_date: string;
  created_at: string;
};

export type Student = {
  id: string;
  parent_id: string;
  full_name: string;
  age: number;
  grade: string;
  avatar_url?: string;
  dietary_notes?: string;
  medical_notes?: string;
  emergency_contact: string;
  camp_id?: string;
};

export type Activity = {
  id: string;
  title: string;
  description: string;
  location: string;
  start_time: string;
  end_time: string;
  image_url?: string;
  camp_id?: string;
  created_at: string;
};

export type Message = {
  id: string;
  sender_id: string;
  recipient_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
};

export type CalendarEvent = {
  id: string;
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  location?: string;
  all_day: boolean;
  created_at: string;
};

export type WellnessReport = {
  id: string;
  student_id: string;
  date: string;
  mood: string;
  participation_level: string;
  notes?: string;
  created_at: string;
};