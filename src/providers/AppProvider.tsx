import React from "react";
import { useAuthStore } from "../store/useAuthStore";
import { getFamilyControllerGetFamilyDetailsQueryKey } from "../api/family-management/family-management";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync().catch(() => {
  // Ignore error if splash screen is already hidden or not available in dev mode
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const userId = useAuthStore((s) => s.userId);
  const bootReady = useAuthStore(
    (s) => s.hasHydrated || s.storageError === "restore",
  );
  const queryClient = React.useMemo(() => {
    const client = new QueryClient();
    client.setQueryDefaults(getFamilyControllerGetFamilyDetailsQueryKey(), {
      staleTime: 15000,
    });
    return client;
  }, [userId]);
  useEffect(() => {
    if (!bootReady) return;
    // Keep the splash until restoration finishes or can show the retry screen.
    SplashScreen.hideAsync().catch(() => {
      // Ignore error if already hidden
    });
  }, [bootReady]);

  return (
    <QueryClientProvider key={userId ?? "signed-out"} client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
