'use client';

import { useEffect } from 'react';
import { authApi } from '@/lib/auth-api';
import { useAuthStore } from '@/store/auth-store';

// On first load, try to refresh the access token (refresh cookie may still be valid).
// If that succeeds, fetch the user. Either way, mark the store as hydrated so
// route guards can stop showing the loading state.
export default function AuthProvider({ children }) {
  const { setAuth, setHydrated, clear } = useAuthStore();

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const refreshRes = await authApi.refresh();
        const token = refreshRes.data.data.accessToken;
        useAuthStore.getState().setAccessToken(token);

        const meRes = await authApi.me();
        if (!cancelled) setAuth(meRes.data.data.user, token);
      } catch {
        if (!cancelled) clear();
      } finally {
        if (!cancelled) setHydrated();
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [setAuth, setHydrated, clear]);

  return children;
}
