import React, { useEffect } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { AppProvider } from '../src/providers/AppProvider';
import { APP_ROLES, useAuthStore } from '../src/store/useAuthStore';
import { StatusBar } from 'expo-status-bar';

function RootLayoutNav() {
  const { role, token } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    // Basic Middleware for Role-based Navigation
    const inAuthGroup = segments[0] === '(auth)';
    
    if (!role || !token) {
      // Not authenticated
      if (!inAuthGroup && segments[0] !== undefined) {
        // Redirect to welcome screen if trying to access protected routes
        router.replace('/');
      }
    } else if (role === APP_ROLES.PARENT) {
      if (inAuthGroup || segments[0] === undefined) {
        router.replace('/(parent)/approval');
      }
    } else if (role === APP_ROLES.KID) {
      if (inAuthGroup || segments[0] === undefined) {
        router.replace('/(kid)/chores');
      }
    }
  }, [role, token, segments]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" options={{ animation: 'fade', presentation: 'transparentModal' }} />
      <Stack.Screen name="(kid)" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="(parent)" options={{ animation: 'slide_from_bottom' }} />
      <Stack.Screen name="pin-lock" options={{ presentation: 'modal' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AppProvider>
      <StatusBar style="dark" />
      <RootLayoutNav />
    </AppProvider>
  );
}
