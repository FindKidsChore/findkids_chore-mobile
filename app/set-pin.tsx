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

export default function SetPinScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [isLoading, setIsLoading] = useState(false);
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

    if (newPin.length === 4) {
      Keyboard.dismiss();
      savePin(newPin);
    }
  };

  const savePin = async (code: string) => {
    setIsLoading(true);
    // TODO: Connect to Real API to save PIN
    setTimeout(() => {
      setIsLoading(false);
      alert("Đã lưu mã PIN thành công!");
      router.back();
    }, 1000);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
        <TouchableOpacity
          haptic={false}
          onPress={() => {
            Keyboard.dismiss();
            router.back();
          }}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
        >
          <AntDesign name="left" size={20} color="#F59E0B" />
          <Text style={styles.backText}>{t("common.back")}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>{t("pin.set")}</Text>
        <Text style={styles.subtitle}>{t("pin.hint")}</Text>

        <TouchableOpacity
          activeOpacity={1}
          onPress={() => inputRef.current?.focus()}
          style={styles.pinContainer}
        >
          {[...Array(4)].map((_, i) => (
            <View
              key={i}
              style={[styles.pinDot, pin.length > i && styles.pinDotFilled]}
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

        {isLoading && (
          <ActivityIndicator
            size="large"
            color={Colors.parent.primary}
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
    backgroundColor: "#F8FAFC",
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
    color: Colors.parent.text,
    marginBottom: 8,
  },
  subtitle: {
    ...Typography.bodyLarge,
    color: Colors.parent.textMuted,
    marginBottom: 40,
    textAlign: "center",
  },
  pinContainer: {
    flexDirection: "row",
    gap: 20,
    marginBottom: 20,
    padding: 20,
  },
  pinDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.parent.border,
    backgroundColor: "transparent",
  },
  pinDotFilled: {
    backgroundColor: Colors.parent.primary,
    borderColor: Colors.parent.primary,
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
