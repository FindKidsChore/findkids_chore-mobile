import { useTranslation } from "../src/i18n/useTranslation";
import { HapticTouchableOpacity as TouchableOpacity } from "../src/components/ui/HapticTouchableOpacity";
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  StyleSheet,
  Text,
  ActivityIndicator,
  TextInput,
  Keyboard,
} from "react-native";
import { useRouter } from "expo-router";
import { Colors } from "../src/constants/Colors";
import { Typography } from "../src/constants/Typography";
import { AntDesign } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function PinLockScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    // Wait for screen transition to complete before focusing
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  const handlePinChange = (text: string) => {
    const newPin = text.replace(/[^0-9]/g, "").slice(0, 4);
    setPin(newPin);
    setError(false);

    if (newPin.length === 4) {
      Keyboard.dismiss();
      verifyPin(newPin);
    }
  };

  const verifyPin = async (code: string) => {
    setIsLoading(true);
    // TODO: Connect to Real API
    setTimeout(() => {
      if (code === "1234") {
        // Success
        setIsLoading(false);
        router.back();
      } else {
        // Error
        setIsLoading(false);
        setError(true);
        setPin("");
        setTimeout(() => inputRef.current?.focus(), 100);
      }
    }, 1000);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
        <TouchableOpacity
          haptic={false}
          onPress={() => router.back()}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel={t("common.close")}
        >
          <AntDesign name="left" size={20} color="#F59E0B" />
          <Text style={styles.backText}>{t("common.close")}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>{t("pin.lock")}</Text>
        <Text style={styles.subtitle}>{t("pin.prompt")}</Text>

        <TouchableOpacity
          activeOpacity={1}
          onPress={() => inputRef.current?.focus()}
          style={styles.pinContainer}
        >
          {[...Array(4)].map((_, i) => (
            <View
              key={i}
              style={[
                styles.pinDot,
                pin.length > i && styles.pinDotFilled,
                error && styles.pinDotError,
              ]}
            />
          ))}
        </TouchableOpacity>

        <TextInput
          ref={inputRef}
          value={pin}
          onChangeText={handlePinChange}
          keyboardType="number-pad"
          style={styles.hiddenInput}
          maxLength={4}
          caretHidden={true}
          autoFocus={true}
        />

        {error && <Text style={styles.errorText}>{t("pin.retry")}</Text>}

        {isLoading && (
          <ActivityIndicator
            size="large"
            color={Colors.light.primary}
            style={styles.loader}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.95)",
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    alignSelf: "flex-start",
    marginLeft: -8,
  },
  backText: {
    color: "#F59E0B",
    fontSize: 18,
    fontFamily: "Inter_500Medium",
    marginLeft: 4,
  },
  content: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 40,
  },
  title: {
    ...Typography.h2,
    color: Colors.light.text,
    marginBottom: 8,
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: Colors.light.text,
    opacity: 0.7,
    marginBottom: 40,
  },
  pinContainer: {
    flexDirection: "row",
    gap: 20,
    marginBottom: 20,
    padding: 20, // Thêm padding để dễ bấm
  },
  pinDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.light.border,
    backgroundColor: "transparent",
  },
  pinDotFilled: {
    backgroundColor: Colors.light.primary,
    borderColor: Colors.light.primary,
  },
  pinDotError: {
    borderColor: Colors.light.danger,
    backgroundColor: Colors.light.danger,
  },
  errorText: {
    ...Typography.bodyMedium,
    color: Colors.light.danger,
    marginBottom: 20,
  },
  hiddenInput: {
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0,
  },
  loader: {
    marginTop: 20,
  },
});
