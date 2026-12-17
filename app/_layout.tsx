import { isAxiosError } from "axios";
import { useEffect } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { AppProvider } from "../src/providers/AppProvider";
import { APP_ROLES, useAuthStore } from "../src/store/useAuthStore";
import { StatusBar } from "expo-status-bar";
import { LogBox, View } from "react-native";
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

import { useAuthControllerGetMe } from "../src/api/language/language";
import { useLanguageSync } from "../src/i18n/useLanguageSync";
import { useMessageNotificationNavigation } from "../src/hooks/use-message-notification-navigation";
import { useProfileLifecycle } from "../src/hooks/useProfileLifecycle";
import { useFamilyControllerGetFamilyDetails } from "../src/api/family-management/family-management";
import { AuthSessionGate } from "../src/components/auth/AuthSessionGate";

function RootLayoutNav() {
  const { role, token, setAuth, logout } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  // Load user info on app startup if token exists
  const {
    data: userProfile,
    dataUpdatedAt,
    error,
  } = useAuthControllerGetMe({
    query: {
      enabled: !!token,
      retry: false, // Do not retry if unauthorized
    },
  });
  useLanguageSync(userProfile, dataUpdatedAt);
  useMessageNotificationNavigation();
  useProfileLifecycle();

  // Fetch family details to check if any KID members exist — used to decide
  // whether the parent still needs to complete onboarding.
  const { data: familyData } = useFamilyControllerGetFamilyDetails({
    query: {
      enabled: !!token && role === APP_ROLES.PARENT,
      retry: false,
    },
  });

  useEffect(() => {
    if (
      userProfile &&
      token &&
      useAuthStore.getState().token === token &&
      useAuthStore.getState().userId === userProfile.id
    ) {
      const userName =
        (userProfile as any).fullName || (userProfile as any).name;
      setAuth(
        token,
        userProfile.role as typeof role,
        userProfile.id,
        userName,
        userProfile.avatarUrl,
        userProfile.parentAlias,
      );
    }
  }, [userProfile]);

  useEffect(() => {
    if (
      token &&
      useAuthStore.getState().token === token &&
      isAxiosError(error) &&
      error.response?.status === 401 &&
      error.config?.headers?.Authorization === `Bearer ${token}`
    ) {
      logout(); // Invalid or expired token
    }
  }, [error]);

  useEffect(() => {
    // Basic Middleware for Role-based Navigation
    const inAuthGroup = segments[0] === "(auth)";
    const inOnboarding = segments[0] === "(onboarding)";

    if (!role || !token) {
      // Not authenticated
      if (!inAuthGroup && segments[0] !== undefined) {
        router.replace("/");
      }
    } else if (role === APP_ROLES.PARENT) {
      if (inAuthGroup || segments[0] === undefined) {
        // A parent with no KID members must complete onboarding first.
        // familyData===undefined means still loading → wait; null/empty members → onboarding.
        const kids =
          (familyData as any)?.members?.filter((m: any) => m.role === "KID") ??
          null;

        if (kids === null) {
          // Family data not yet loaded — do nothing, wait for next effect run
          return;
        }

        if (kids.length === 0) {
          router.replace("/(onboarding)/step1-notification");
        } else {
          router.replace("/(parent)/approval");
        }
      } else if (inOnboarding) {
        // Already in onboarding — let the screens handle navigation
      }
    } else if (role === APP_ROLES.KID) {
      if (inAuthGroup || segments[0] === undefined) {
        router.replace("/(kid)/chores");
      }
    }
  }, [role, token, segments, familyData]);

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
        name="language-settings"
        options={{ animation: "slide_from_right", gestureEnabled: true }}
      />
      <Stack.Screen
        name="week-start-settings"
        options={{ animation: "slide_from_right", gestureEnabled: true }}
      />
      <Stack.Screen
        name="notification-settings"
        options={{ animation: "slide_from_right", gestureEnabled: true }}
      />
      <Stack.Screen
        name="family-settings"
        options={{ animation: "slide_from_right", gestureEnabled: true }}
      />
      <Stack.Screen
        name="kid-profile"
        options={{ animation: "slide_from_right", gestureEnabled: true }}
      />
      <Stack.Screen
        name="parent-profile"
        options={{ animation: "slide_from_right", gestureEnabled: true }}
      />
      <Stack.Screen
        name="kid-statistics"
        options={{ animation: "slide_from_right", gestureEnabled: true }}
      />
      <Stack.Screen
        name="kid-achievements"
        options={{ animation: "slide_from_right", gestureEnabled: true }}
      />
      <Stack.Screen
        name="(onboarding)"
        options={{ animation: "slide_from_right", gestureEnabled: false }}
      />
    </Stack>
  );
}

import { StarAnimationProvider } from "../src/providers/StarAnimationProvider";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { IncomingCallBanner } from "../src/components/call/IncomingCallBanner";
import { CallOverlay } from "../src/components/call/CallOverlay";
import { useCallNotifications } from "../src/hooks/use-call-notifications";

function SessionContent() {
  useCallNotifications();
  return (
    <>
      <RootLayoutNav />
      <IncomingCallBanner />
      <CallOverlay />
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProvider>
        <AuthSessionGate>
          <StarAnimationProvider>
            <StatusBar style="dark" />
            <View style={{ flex: 1 }}>
              <SessionContent />
            </View>
          </StarAnimationProvider>
        </AuthSessionGate>
      </AppProvider>
    </GestureHandlerRootView>
  );
}
