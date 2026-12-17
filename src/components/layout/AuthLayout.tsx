import { useTranslation } from "../../i18n/useTranslation";
import { HapticTouchableOpacity as TouchableOpacity } from "../../../src/components/ui/HapticTouchableOpacity";
import React, { useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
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
  footer?: React.ReactNode;
  scrollRef?: React.Ref<any>;
  titleContent?: React.ReactNode;
}

export function AuthLayout({
  title,
  subtitle,
  extraScrollHeight = 20,
  children,
  footer,
  scrollRef,
  titleContent,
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
    <KeyboardAvoidingView
      style={styles.container}
      // Native modal stacks do not consistently resize their content on Android.
      // Reserve the keyboard area once when there is a fixed action footer.
      enabled={Platform.OS === "ios" || !!footer}
      behavior={
        footer ? (Platform.OS === "android" ? "height" : "padding") : undefined
      }
    >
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
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            {
              paddingTop: Math.max(insets.top, 16),
              paddingBottom: 12,
              paddingHorizontal: 100,
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1,
              opacity: headerTitleOpacity,
            },
          ]}
        >
          <Text style={styles.headerSmallTitle} numberOfLines={1}>
            {title}
          </Text>
        </Animated.View>

        <TouchableOpacity
          haptic={false}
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
        style={{ flex: 1 }}
        ref={scrollRef as any}
        contentContainerStyle={{
          flexGrow: 1,
          paddingBottom: Math.max(insets.bottom + 16, 24),
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        enableOnAndroid={false}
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
          {titleContent ?? <Text style={styles.largeTitle}>{title}</Text>}
          {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
          {children}
        </View>
      </KeyboardAwareScrollView>
      {footer && (
        <View
          style={[
            styles.footer,
            { paddingBottom: Math.max(insets.bottom, 16) },
          ]}
        >
          {footer}
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF",
  },
  inner: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  footer: {
    flexShrink: 0,
    paddingTop: 12,
    paddingHorizontal: 24,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    backgroundColor: "#FFF",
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
    minHeight: 48,
    minWidth: 44,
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
    color: "#64748B",
    marginBottom: 32,
    lineHeight: 24,
    textAlign: "center",
  },
});
