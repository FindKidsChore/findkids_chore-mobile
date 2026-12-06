import React from "react";
import { View, ActivityIndicator, Modal, StyleSheet, Text } from "react-native";
import { Colors } from "../../constants/Colors";

interface LoadingOverlayProps {
  visible: boolean;
  message?: string;
}

export const LoadingOverlay = ({
  visible,
  message = "Đang xử lý...",
}: LoadingOverlayProps) => {
  if (!visible) return null;

  // Header callers must not constrain the loading overlay to their own bounds.
  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={() => {}}
    >
      <View style={styles.overlay}>
        <View
          style={styles.container}
          accessible
          accessibilityViewIsModal
          accessibilityRole="progressbar"
          accessibilityLabel={message}
          accessibilityState={{ busy: true }}
        >
          <ActivityIndicator size="large" color={Colors.parent.primary} />
          {message ? <Text style={styles.text}>{message}</Text> : null}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    padding: 24,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "100%",
    maxWidth: 320,
    backgroundColor: "white",
    padding: 24,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  text: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    textAlign: "center",
  },
});
