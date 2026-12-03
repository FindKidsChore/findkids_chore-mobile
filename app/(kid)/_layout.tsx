import React from "react";
import { Tabs } from "expo-router";
import { Colors } from "../../src/constants/Colors";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  KidPetProvider,
  KID_TAB_HEIGHT,
} from "../../src/components/pet-streak/KidPetProvider";
import { useAuthStore } from "../../src/store/useAuthStore";
import { useTranslation } from "../../src/i18n/useTranslation";

export default function KidTabLayout() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const kidId = useAuthStore((state) =>
    state.role === "KID" ? state.userId : null,
  );

  const tabs = (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#8CC63F",
        tabBarInactiveTintColor: Colors.parent.textMuted,
        tabBarStyle: {
          backgroundColor: Colors.parent.card,
          borderTopWidth: 0,
          elevation: 10,
          height: KID_TAB_HEIGHT + insets.bottom,
          paddingBottom: 8 + insets.bottom,
          paddingTop: 8,
        },
      }}
    >
      <Tabs.Screen
        name="chores"
        options={{
          title: t("chores.title"),
          tabBarIcon: ({ color }) => (
            <Ionicons name="checkmark-circle" size={28} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="store"
        options={{
          title: t("rewards.store"),
          tabBarIcon: ({ color }) => (
            <Ionicons name="gift" size={28} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="family"
        options={{
          title: t("family.title"),
          tabBarIcon: ({ color }) => (
            <Ionicons name="chatbubbles" size={28} color={color} />
          ),
        }}
      />
    </Tabs>
  );

  return kidId ? (
    <KidPetProvider key={kidId} kidId={kidId}>
      {tabs}
    </KidPetProvider>
  ) : (
    tabs
  );
}
