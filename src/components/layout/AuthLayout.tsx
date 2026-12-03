import { useTranslation } from "../../i18n/useTranslation";
import { HapticTouchableOpacity as TouchableOpacity } from "../../../src/components/ui/HapticTouchableOpacity";
import React, { useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useRouter } from "expo-router";
import { AntDesign } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Typography } from "../../constants/Typography";

interface AuthLayoutProps {
  title: string;
  subtitle?: string;
  extraScrollHeight?: number;
  children: React.ReactNode;
  scrollRef?: React.Ref<any>;
}

export function AuthLayout({
  title,
  subtitle,
  extraScrollHeight = 20,
  children,
  scrollRef,
}: AuthLayoutProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;

  const headerTitleOpacity = scrollY.interpolate({
    inputRange: [20, 60],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  const headerShadowOpacity = scrollY.interpolate({
    inputRange: [0, 20],
    outputRange: [0, 0.05],
    extrapolate: "clamp",
  });

  const headerBorderOpacity = scrollY.interpolate({
    inputRange: [0, 20],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  return (
    <View style={styles.container}>
      {/* Header */}
      <Animated.View
        style={[
          styles.header,
          {
            paddingTop: Math.max(insets.top, 16),
            shadowOpacity: headerShadowOpacity,
            borderBottomWidth: 1,
            borderBottomColor: headerBorderOpacity.interpolate({
              inputRange: [0, 1],
              outputRange: ["rgba(241, 245, 249, 0)", "rgba(241, 245, 249, 1)"],
            }),
          },
        ]}
      >
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              paddingTop: Math.max(insets.top, 16),
              paddingBottom: 12,
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1,
              pointerEvents: "none",
              opacity: headerTitleOpacity,
            },
          ]}
        >
          <Text style={styles.headerSmallTitle} numberOfLines={1}>
            {title}
          </Text>
        </Animated.View>

        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
          accessibilityHint={t("ui.backHint")}
        >
          <AntDesign name="left" size={20} color="#F59E0B" />
          <Text style={styles.backText}>{t("common.back")}</Text>
        </TouchableOpacity>
      </Animated.View>

      <KeyboardAwareScrollView
        ref={scrollRef as any}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        enableOnAndroid={true}
        extraScrollHeight={extraScrollHeight}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false },
        )}
        scrollEventThrottle={16}
        alwaysBounceVertical={true}
        bounces={true}
      >
        <View style={[styles.inner, { paddingTop: 16 }]}>
          <Text style={styles.largeTitle}>{title}</Text>
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          {children}
        </View>
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  inner: {
    flex: 1,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 12,
    backgroundColor: "#FFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    marginLeft: -8,
    zIndex: 2,
  },
  backText: {
    color: "#F59E0B",
    fontSize: 18,
    fontWeight: "500",
    marginLeft: 4,
  },
  headerSmallTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
  },
  largeTitle: {
    ...Typography.h1,
    color: "#000",
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 12,
    lineHeight: 40,
  },
  subtitle: {
    ...Typography.bodyMedium,
    color: "#94A3B8",
    marginBottom: 32,
    lineHeight: 24,
    textAlign: "center",
  },
});
