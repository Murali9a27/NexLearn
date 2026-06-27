import { create } from 'zustand';

// Access token lives in memory only (no localStorage). Refresh happens via httpOnly cookie.
export const useAuthStore = create((set) => ({
  user: null,
  accessToken: null,
  isHydrated: false, // becomes true after the initial /auth/me check completes

  setAuth: (user, accessToken) => set({ user, accessToken }),
  setUser: (user) => set({ user }),
  setAccessToken: (accessToken) => set({ accessToken }),
  setHydrated: () => set({ isHydrated: true }),
  clear: () => set({ user: null, accessToken: null }),
}));
