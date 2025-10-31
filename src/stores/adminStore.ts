import { create } from 'zustand';
import { supabase } from '../lib/supabase';

type AdminState = {
  isAdmin: boolean;
  loading: boolean;
  error: string | null;
  checkAdminStatus: () => Promise<void>;
  resetAdminStatus: () => void;
};

export const useAdminStore = create<AdminState>((set) => ({
  isAdmin: false,
  loading: true,
  error: null,

  checkAdminStatus: async () => {
    try {
      set({ loading: true, error: null });
      
      // Get current user's ID
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        set({ isAdmin: false, loading: false, error: 'Not authenticated' });
        return;
      }
      
      const userId = sessionData.session.user.id;
      console.log('Retrieved userId:', userId); // Added logging

      // Check if user is in the admins table or has the admin role
      // For this implementation, we'll use RLS policies to determine admin status
      // In a real production app, you would have a more robust admin role system
      
      const { data, error } = await supabase
        .from('admin_users')
        .select('*')
        .eq('user_id', userId)
        .single();
      
      if (error && error.code !== 'PGRST116') {
        console.error('Error checking admin status:', error);
        set({ isAdmin: false, loading: false, error: error.message });
        return;
      }
      
      // If we have a record, user is an admin
      const isAdmin = !!data;
      console.log('Is user admin based on database check:', isAdmin); // Added logging
      
      // For development, allow all authenticated users to be admins temporarily
      // REMOVE THIS IN PRODUCTION
      const devMode = true; // Change to false in production
      
      console.log('Development mode enabled:', devMode); // Added logging
      console.log('Final isAdmin value:', devMode ? true : isAdmin); // Added logging

      set({ 
        isAdmin: devMode ? true : isAdmin, 
        loading: false,
        error: null
      });
    } catch (error) {
      console.error('Error checking admin status:', error);
      set({ 
        isAdmin: false, 
        loading: false, 
        error: 'Failed to check admin status' 
      });
    }
  },
  
  resetAdminStatus: () => {
    set({ isAdmin: false, loading: false, error: null });
  }
}));