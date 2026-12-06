import { Stack } from "expo-router";

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        gestureEnabled: false,
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="step1-notification" />
      <Stack.Screen name="step2-kid-info" />
      <Stack.Screen name="step3-kid-avatar" />
    </Stack>
  );
}
