import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
} from "react-native";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import { Ionicons } from "@expo/vector-icons";
import { Typography } from "../../constants/Typography";
import { Colors } from "../../constants/Colors";
import { getLedgerControllerCreateManualTransactionMutationOptions } from "../../api/ledger/ledger";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import Toast from "react-native-toast-message";

export interface AdjustBalanceModalProps {
  visible: boolean;
  onClose: () => void;
  kidId: string;
  currentBalance: number;
}

export function AdjustBalanceModal({
  visible,
  onClose,
  kidId,
  currentBalance,
}: AdjustBalanceModalProps) {
  const [amount, setAmount] = useState(0);
  const [description, setDescription] = useState("");
  const queryClient = useQueryClient();

  const mutationOptions =
    getLedgerControllerCreateManualTransactionMutationOptions();
  const mutation = useMutation({
    ...mutationOptions,
    onSuccess: () => {
      Toast.show({
        type: "success",
        text1: "Thành công",
        text2: "Đã cập nhật số dư sao cho bé!",
      });
      // Invalidate queries to refresh balance and history
      queryClient.invalidateQueries({
        queryKey: ["ledgerControllerGetHistory"],
      });
      queryClient.invalidateQueries({
        queryKey: ["familyControllerGetMyFamily"],
      });
      queryClient.invalidateQueries({ queryKey: ["userControllerGetMe"] });
      queryClient.invalidateQueries({
        queryKey: ["choresControllerGetKidChores"],
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      handleClose();
    },
    onError: (error: any) => {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: error?.response?.data?.message || "Không thể cập nhật số dư.",
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
  });

  const handleClose = () => {
    setAmount(0);
    setDescription("");
    onClose();
  };

  const handleSave = () => {
    if (amount === 0) {
      handleClose();
      return;
    }

    const type = amount > 0 ? "EARN" : "PENALTY";
    const absAmount = Math.abs(amount);

    mutation.mutate({
      data: {
        childId: kidId,
        type,
        amount: absAmount,
        description: description || undefined,
      },
    });
  };

  const handleIncrement = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAmount((prev) => prev + 1);
  };

  const handleDecrement = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAmount((prev) => prev - 1);
  };

  const updatedBalance = currentBalance + amount;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.overlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={styles.keyboardView}
          >
            <View style={styles.modalContent}>
              <View style={styles.header}>
                <Text style={styles.title}>Điều chỉnh</Text>
                <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
                  <Ionicons name="close" size={24} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <View style={styles.stepperContainer}>
                <TouchableOpacity
                  onPress={handleDecrement}
                  style={styles.stepBtn}
                >
                  <Ionicons
                    name="remove"
                    size={24}
                    color={Colors.parent.success}
                  />
                </TouchableOpacity>

                <View style={styles.amountDisplay}>
                  <TextInput
                    style={styles.amountInput}
                    value={amount.toString()}
                    onChangeText={(val) => {
                      const num = parseInt(val, 10);
                      if (!isNaN(num)) {
                        setAmount(num);
                      } else if (val === "" || val === "-") {
                        setAmount(val === "-" ? -0 : 0);
                      }
                    }}
                    keyboardType="numbers-and-punctuation"
                  />
                  <Text style={styles.amountIcon}>⭐️</Text>
                </View>

                <TouchableOpacity
                  onPress={handleIncrement}
                  style={styles.stepBtn}
                >
                  <Ionicons
                    name="add"
                    size={24}
                    color={Colors.parent.success}
                  />
                </TouchableOpacity>
              </View>

              <Text style={styles.previewText}>
                Số Dư Đã Cập Nhật:{" "}
                <Text style={styles.previewHighlight}>{updatedBalance} ⭐️</Text>
              </Text>

              <TextInput
                style={styles.reasonInput}
                placeholder="Viết lý do của bạn (Tùy chọn)"
                placeholderTextColor="#94A3B8"
                value={description}
                onChangeText={setDescription}
                maxLength={255}
              />

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleSave}
                disabled={mutation.isPending || amount === 0}
              >
                {mutation.isPending ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.saveBtnText}>Lưu</Text>
                )}
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  keyboardView: {
    width: "100%",
  },
  modalContent: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    alignItems: "center",
  },
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
    position: "relative",
  },
  title: {
    ...Typography.h3,
    color: Colors.parent.text,
  },
  closeBtn: {
    position: "absolute",
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },
  stepperContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 16,
  },
  stepBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  amountDisplay: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    minWidth: 120,
    justifyContent: "center",
  },
  amountInput: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.parent.text,
    textAlign: "center",
    minWidth: 40,
  },
  amountIcon: {
    fontSize: 20,
    marginLeft: 4,
  },
  previewText: {
    ...Typography.bodyMedium,
    color: "#64748B",
    marginBottom: 24,
  },
  previewHighlight: {
    color: "#F59E0B",
    fontWeight: "bold",
  },
  reasonInput: {
    width: "100%",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 16,
    ...Typography.bodyMedium,
    color: Colors.parent.text,
    marginBottom: 24,
  },
  saveBtn: {
    width: "100%",
    backgroundColor: Colors.parent.primary,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnText: {
    ...Typography.bodyLarge,
    color: "#FFF",
    fontWeight: "bold",
  },
});
