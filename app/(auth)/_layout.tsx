import React from "react";
import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        presentation: "card",
        animation: "fade",
        contentStyle: { backgroundColor: "#FFF" },
      }}
    >
      <Stack.Screen
        name="login"
        options={{
          presentation: "transparentModal",
          contentStyle: { backgroundColor: "transparent" },
        }}
      />
      <Stack.Screen
        name="sign-in"
        options={{ animation: "slide_from_right" }}
      />
      <Stack.Screen name="join" />
    </Stack>
  );
}
