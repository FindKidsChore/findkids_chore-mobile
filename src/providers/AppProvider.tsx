import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync().catch(() => {
  // Ignore error if splash screen is already hidden or not available in dev mode
});

const queryClient = new QueryClient();

export function AppProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Hide the splash screen after the provider has mounted
    SplashScreen.hideAsync().catch(() => {
      // Ignore error if already hidden
    });
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
