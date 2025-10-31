import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { Student, Camp, Activity } from '../lib/supabase';
import { useAuthStore } from './authStore';

type StudentState = {
  student: Student | null;
  camp: Camp | null;
  loading: boolean;
  error: string | null;
  fetchStudentData: () => Promise<void>;
  resetStudentData: () => void;
};

export const useStudentStore = create<StudentState>((set) => ({
  student: null,
  camp: null,
  loading: false,
  error: null,

  fetchStudentData: async () => {
    try {
      set({ loading: true, error: null });
      
      // Get current user's ID
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        set({ loading: false, error: 'Not authenticated' });
        return;
      }
      
      const userId = sessionData.session.user.id;
      
      // Fetch the student data for this parent
      // Using maybeSingle() instead of single() to handle the case when no student is found
      const { data: studentData, error: studentError } = await supabase
        .from('students')
        .select('*')
        .eq('parent_id', userId)
        .maybeSingle(); // Changed from single() to maybeSingle()
      
      if (studentError) {
        set({ loading: false, error: studentError.message });
        return;
      }
      
      // If student has a camp, fetch the camp details
      let campData = null;
      if (studentData && studentData.camp_id) {
        const { data: camp, error: campError } = await supabase
          .from('camps')
          .select('*')
          .eq('id', studentData.camp_id)
          .single();
        
        if (!campError) {
          campData = camp;
        }
      }
      
      set({ 
        student: studentData as Student, 
        camp: campData as Camp,
        loading: false 
      });
    } catch (error) {
      console.error('Error fetching student data:', error);
      set({ loading: false, error: 'Failed to fetch student data' });
    }
  },
  
  resetStudentData: () => {
    set({ student: null, camp: null, loading: false, error: null });
  }
}));