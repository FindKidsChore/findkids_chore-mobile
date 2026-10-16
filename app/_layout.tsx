import { useEffect } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { AppProvider } from "../src/providers/AppProvider";
import { APP_ROLES, useAuthStore } from "../src/store/useAuthStore";
import { StatusBar } from "expo-status-bar";
import { LogBox } from "react-native";
import "../global.css";

LogBox.ignoreLogs(["SafeAreaView has been deprecated"]);

const originalWarn = console.warn;
console.warn = (...args) => {
  if (
    args[0] &&
    typeof args[0] === "string" &&
    args[0].includes("SafeAreaView has been deprecated")
  ) {
    return;
  }
  originalWarn(...args);
};

import { useAuthControllerGetMe } from "../src/api/authentication/authentication";

function RootLayoutNav() {
  const { role, token, setAuth, logout } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  // Load user info on app startup if token exists
  const { data: userProfile, isError } = useAuthControllerGetMe({
    query: {
      enabled: !!token,
      retry: false, // Do not retry if unauthorized
    },
  });

  useEffect(() => {
    if (userProfile && token) {
      const userName =
        (userProfile as any).fullName || (userProfile as any).name;
      setAuth(
        token,
        userProfile.role as typeof role,
        userProfile.id,
        userName,
        userProfile.avatarUrl,
      );
    }
  }, [userProfile]);

  useEffect(() => {
    if (isError) {
      logout(); // Invalid or expired token
    }
  }, [isError]);

  useEffect(() => {
    // Basic Middleware for Role-based Navigation
    const inAuthGroup = segments[0] === "(auth)";

    if (!role || !token) {
      // Not authenticated
      if (!inAuthGroup && segments[0] !== undefined) {
        // Redirect to welcome screen if trying to access protected routes
        router.replace("/");
      }
    } else if (role === APP_ROLES.PARENT) {
      if (inAuthGroup || segments[0] === undefined) {
        router.replace("/(parent)/approval");
      }
    } else if (role === APP_ROLES.KID) {
      if (inAuthGroup || segments[0] === undefined) {
        router.replace("/(kid)/chores");
      }
    }
  }, [role, token, segments]);

  return (
    <Stack screenOptions={{ headerShown: false, gestureEnabled: false }}>
      <Stack.Screen name="index" options={{ gestureEnabled: false }} />
      <Stack.Screen
        name="(auth)"
        options={{
          animation: "fade",
          presentation: "transparentModal",
          gestureEnabled: false,
        }}
      />
      <Stack.Screen
        name="(kid)"
        options={{ animation: "slide_from_right", gestureEnabled: false }}
      />
      <Stack.Screen
        name="(parent)"
        options={{ animation: "slide_from_right", gestureEnabled: false }}
      />
      <Stack.Screen name="pin-lock" options={{ presentation: "modal" }} />
      <Stack.Screen name="set-pin" options={{ gestureEnabled: true }} />
      <Stack.Screen
        name="family-settings"
        options={{ animation: "slide_from_right", gestureEnabled: true }}
      />
      <Stack.Screen
        name="kid-profile"
        options={{ animation: "slide_from_right", gestureEnabled: true }}
      />
    </Stack>
  );
}

import { StarAnimationProvider } from "../src/providers/StarAnimationProvider";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { IncomingCallBanner } from "../src/components/call/IncomingCallBanner";
import { registerGlobals } from "@livekit/react-native";
import { useCallNotifications } from "../src/hooks/use-call-notifications";

// LiveKit cần đăng ký WebRTC globals đúng một lần trước khi bất kỳ Room nào được tạo.
registerGlobals();

export default function RootLayout() {
  useCallNotifications();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProvider>
        <StarAnimationProvider>
          <StatusBar style="dark" />
          <IncomingCallBanner />
          <RootLayoutNav />
        </StarAnimationProvider>
      </AppProvider>
    </GestureHandlerRootView>
  );
}
