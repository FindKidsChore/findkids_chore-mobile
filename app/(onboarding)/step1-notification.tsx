import { useTranslation } from "../../src/i18n/useTranslation";
import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { HapticTouchableOpacity as TouchableOpacity } from "../../src/components/ui/HapticTouchableOpacity";
import { Colors } from "../../src/constants/Colors";

const { width } = Dimensions.get("window");

export default function OnboardingStep1Screen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 20) }]}>
      {/* Top Right Button */}
      <View style={styles.topBar}>
        <View style={{ flex: 1 }} />
        <TouchableOpacity
          style={styles.nextBtn}
          onPress={() => router.push("/(onboarding)/step2-kid-info")}
          accessibilityRole="button"
          accessibilityLabel={t("common.continue")}
        >
          <Text style={styles.nextBtnText}>{t("common.next")}</Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <Text style={styles.stepLabel}>{t("onboarding.step1")}</Text>
        <Text style={styles.title}>
          {t("onboarding.notifications")}
        </Text>
        <Text style={styles.subtitle}>
          {t("onboarding.notificationsHelp")}
        </Text>

        {/* Placeholder for image — bạn có thể chèn ảnh ở đây */}
        <View
          style={styles.imagePlaceholder}
          accessibilityLabel={t("onboarding.illustration")}
        >
          {/* TODO: Replace with <Image source={require('../../assets/onboarding/step1.png')} style={styles.image} /> */}
          <Text style={styles.imagePlaceholderText}>📱</Text>
          <Text style={styles.imagePlaceholderLabel}>
            Chèn ảnh minh họa tại đây
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F8F8",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  nextBtn: {
    backgroundColor: Colors.parent.secondary,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  nextBtnText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "600",
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.parent.textMuted,
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#000",
    lineHeight: 36,
    marginBottom: 14,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.parent.textMuted,
    lineHeight: 22,
    marginBottom: 40,
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E8F5D6",
    borderRadius: 24,
    marginBottom: 32,
    borderWidth: 2,
    borderColor: "#C5E5A0",
    borderStyle: "dashed",
  },
  imagePlaceholderText: {
    fontSize: 56,
    marginBottom: 12,
  },
  imagePlaceholderLabel: {
    fontSize: 14,
    color: Colors.parent.primary,
    fontWeight: "500",
  },
});
