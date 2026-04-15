'use client';

import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import { useAuthStore } from '@/store/auth';
import { useStore } from '@/store/useStore';

function AppBootstrap() {
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const fetchListings = useStore((state) => state.fetchListings);
  const fetchProfile = useStore((state) => state.fetchProfile);

  useEffect(() => {
    fetchListings().catch(() => undefined);
  }, [fetchListings]);

  useEffect(() => {
    if (!isHydrated) {
      return;
    }
    checkAuth().catch(() => undefined);
  }, [checkAuth, isHydrated]);

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }
    fetchProfile().catch(() => undefined);
  }, [fetchProfile, isAuthenticated]);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AppBootstrap />
      {children}
      <Toaster
        position="top-center"
        reverseOrder={false}
        toastOptions={{
          style: {
            background: '#0f172a',
            color: '#f8fafc',
            borderRadius: '14px',
          },
        }}
      />
    </>
  );
}
