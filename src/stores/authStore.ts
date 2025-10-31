import { create } from 'zustand';
import { supabase, auth } from '../lib/supabase';
import type { Session } from '@supabase/supabase-js';

type AuthState = {
  session: Session | null;
  initialized: boolean;
  loading: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  initialized: false,
  loading: false,
  error: null,

  initialize: async () => {
    try {
      // Check for existing session
      const { data } = await auth.getSession();
      set({ session: data.session, initialized: true });

      // Set up auth state listener
      auth.onAuthStateChange((event, session) => {
        set({ session });
      });
    } catch (error) {
      console.error('Error initializing auth:', error);
      set({ initialized: true });
    }
  },

  signIn: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { error } = await auth.signInWithPassword({ email, password });
      return { error: error ? error.message : null };
    } catch (error) {
      return { error: 'An unexpected error occurred' };
    } finally {
      set({ loading: false });
    }
  },

  signUp: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { error } = await auth.signUp({ 
        email, 
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/login`
        }
      });
      return { error: error ? error.message : null };
    } catch (error) {
      return { error: 'An unexpected error occurred' };
    } finally {
      set({ loading: false });
    }
  },

  signOut: async () => {
    set({ loading: true });
    try {
      await auth.signOut();
      set({ session: null });
    } catch (error) {
      console.error('Error signing out:', error);
    } finally {
      set({ loading: false });
    }
  },

  resetPassword: async (email) => {
    set({ loading: true, error: null });
    try {
      const { error } = await auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });
      return { error: error ? error.message : null };
    } catch (error) {
      return { error: 'An unexpected error occurred' };
    } finally {
      set({ loading: false });
    }
  },
}));