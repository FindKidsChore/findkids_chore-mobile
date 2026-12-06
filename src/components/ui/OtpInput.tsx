import { HapticTouchableOpacity as TouchableOpacity } from "../../../src/components/ui/HapticTouchableOpacity";
import React, { useRef, useEffect } from "react";
import { View, Text, TextInput, StyleSheet } from "react-native";

interface OtpInputProps {
  code: string;
  setCode: (code: string) => void;
  length?: number;
  autoFocus?: boolean;
}

export function OtpInput({
  code,
  setCode,
  length = 6,
  autoFocus = true,
}: OtpInputProps) {
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    // We let the native autoFocus handle the initial focus,
    // but keep a fallback just in case
    if (autoFocus && inputRef.current) {
      const timeout = setTimeout(() => {
        inputRef.current?.focus();
      }, 600);
      return () => clearTimeout(timeout);
    }
  }, [autoFocus]);

  return (
    <View style={styles.otpSection}>
      <TouchableOpacity
        activeOpacity={1}
        style={styles.otpContainer}
        onPress={() => inputRef.current?.focus()}
      >
        {[...Array(length)].map((_, i) => {
          const isActive = code.length === i;
          const isFilled = code.length > i;
          return (
            <View
              key={i}
              style={[styles.otpBox, isActive && styles.otpBoxActive]}
            >
              {isFilled ? (
                <Text style={styles.otpText}>{code[i]}</Text>
              ) : isActive ? (
                <View style={styles.cursor} />
              ) : null}
            </View>
          );
        })}
      </TouchableOpacity>

      <TextInput
        cssInterop={false}
        ref={inputRef}
        value={code}
        onChangeText={(text) =>
          setCode(text.replace(/[^0-9]/g, "").slice(0, length))
        }
        keyboardType="number-pad"
        style={styles.hiddenInput}
        maxLength={length}
        caretHidden={true}
        selectionColor="transparent"
        underlineColorAndroid="transparent"
        autoCorrect={false}
        autoFocus={autoFocus}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  otpSection: {
    alignItems: "center",
    marginBottom: 32,
  },
  otpContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    gap: 8,
  },
  otpBox: {
    flex: 1,
    aspectRatio: 3 / 4,
    backgroundColor: "#E2E8F0",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "transparent",
  },
  otpBoxActive: {
    borderColor: "#F59E0B",
    backgroundColor: "#FFF",
  },
  otpText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#000",
  },
  cursor: {
    width: 2,
    height: 32,
    backgroundColor: "#000",
  },
  hiddenInput: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    opacity: 0,
    color: "transparent",
    backgroundColor: "transparent",
  },
});
