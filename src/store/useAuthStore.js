import { create } from 'zustand';
import { supabaseAuth, getSupabaseClient } from '../lib/supabase';

const GUEST_MODE_KEY = 'adhd_guest_mode';
const GUEST_USER = { id: 'local-guest', email: 'حالت محلی', isGuest: true };

export const useAuthStore = create((set, get) => ({
  user: null,
  isAdmin: false,
  loading: true,

  init: async () => {
    // Immediately enter local guest mode if user previously chose it
    if (localStorage.getItem(GUEST_MODE_KEY) === 'true') {
      set({ user: GUEST_USER, isAdmin: false, loading: false });
      return;
    }

    const supabase = getSupabaseClient();
    if (!supabase) {
      set({ loading: false });
      return;
    }

    try {
      // Check active session (guard against paused/unreachable Supabase)
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user || null;

      set({
        user,
        isAdmin: user?.email === 'its.n04h2005@gmail.com',
        loading: false,
      });

      // Listen for auth changes
      supabase.auth.onAuthStateChange((_event, session) => {
        if (localStorage.getItem(GUEST_MODE_KEY) === 'true') return;
        const u = session?.user || null;
        set({
          user: u,
          isAdmin: u?.email === 'its.n04h2005@gmail.com',
        });
      });
    } catch (err) {
      console.warn('[Auth] Supabase unreachable, falling back to login/guest screen:', err);
      set({ user: null, isAdmin: false, loading: false });
    }
  },

  enterGuestMode: () => {
    localStorage.setItem(GUEST_MODE_KEY, 'true');
    set({ user: GUEST_USER, isAdmin: false, loading: false });
  },

  login: async (email, password) => {
    const { data, error } = await supabaseAuth.signIn(email, password);
    if (error) throw new Error(error.message || error);
    localStorage.removeItem(GUEST_MODE_KEY);
    return data;
  },

  register: async (email, password) => {
    const { data, error } = await supabaseAuth.signUp(email, password);
    if (error) throw new Error(error.message || error);
    localStorage.removeItem(GUEST_MODE_KEY);
    return data;
  },

  logout: async () => {
    const wasGuest = get().user?.isGuest;
    localStorage.removeItem(GUEST_MODE_KEY);
    if (!wasGuest) {
      await supabaseAuth.signOut().catch(() => {});
    }
    set({ user: null, isAdmin: false });
  },
}));
