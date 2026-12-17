import { useTranslation } from "../../i18n/useTranslation";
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
import { Feather, Ionicons } from "@expo/vector-icons";
import { Typography } from "../../constants/Typography";
import { Colors } from "../../constants/Colors";
import {
  getLedgerControllerCreateManualTransactionMutationOptions,
  getLedgerControllerGetHistoryQueryKey,
} from "../../api/ledger/ledger";
import { getAuthControllerGetMeQueryKey } from "../../api/authentication/authentication";
import { getFamilyControllerGetFamilyDetailsQueryKey } from "../../api/family-management/family-management";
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
  const { t } = useTranslation();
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
        text1: t("common.success"),
        text2: "Đã cập nhật số dư sao cho bé!",
      });
      // Invalidate queries to refresh balance and history
      queryClient.invalidateQueries({
        queryKey: getLedgerControllerGetHistoryQueryKey(kidId),
      });
      queryClient.invalidateQueries({
        queryKey: getFamilyControllerGetFamilyDetailsQueryKey(),
      });
      queryClient.invalidateQueries({
        queryKey: getAuthControllerGetMeQueryKey(),
      });
      queryClient.invalidateQueries({
        queryKey: ["choresControllerGetKidChores"],
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      handleClose();
    },
    onError: (error: any) => {
      Toast.show({
        type: "error",
        text1: t("common.error"),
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
                <Text style={styles.title}>{t("stars.adjust")}</Text>
                <TouchableOpacity
                  haptic={false}
                  onPress={handleClose}
                  style={styles.closeBtn}
                >
                  <Ionicons name="close" size={24} color="#94A3B8" />
                </TouchableOpacity>
              </View>

              <View style={styles.stepperContainer}>
                <TouchableOpacity
                  onPress={handleDecrement}
                  style={styles.stepBtn}
                  accessibilityRole="button"
                  accessibilityLabel={t("stars.removeOne")}
                >
                  <Feather
                    name="minus"
                    size={24}
                    color={Colors.parent.textMuted}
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
                    accessibilityLabel={t("stars.adjustAmount")}
                  />
                  <Ionicons
                    name="star"
                    size={20}
                    color={Colors.parent.warning}
                  />
                </View>

                <TouchableOpacity
                  onPress={handleIncrement}
                  style={styles.stepBtn}
                  accessibilityRole="button"
                  accessibilityLabel={t("stars.addOne")}
                >
                  <Feather
                    name="plus"
                    size={24}
                    color={Colors.parent.success}
                  />
                </TouchableOpacity>
              </View>

              <Text style={styles.previewText}>
                {t("stars.updatedBalance")}{" "}
                <Text style={styles.previewHighlight}>
                  {updatedBalance}{" "}
                  <Ionicons
                    name="star"
                    size={20}
                    color={Colors.parent.warning}
                  />
                </Text>
              </Text>

              <TextInput
                style={styles.reasonInput}
                placeholder={t("stars.reason")}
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
                  <Text style={styles.saveBtnText}>{t("common.save")}</Text>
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
    fontFamily: "Roboto",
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
    gap: 12,
    backgroundColor: Colors.parent.background,
    borderRadius: 16,
    padding: 8,
    marginBottom: 16,
  },
  stepBtn: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
  },
  amountDisplay: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 56,
    backgroundColor: "#FFF",
    borderRadius: 12,
  },
  amountInput: {
    ...Typography.h2,
    fontFamily: "Roboto",
    color: Colors.parent.text,
    textAlign: "center",
    minWidth: 40,
  },
  previewText: {
    ...Typography.bodyMedium,
    fontFamily: "Roboto",
    color: "#64748B",
    fontSize: 18,
    marginBottom: 24,
  },
  previewHighlight: {
    fontFamily: "Roboto",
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
    fontFamily: "Roboto",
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
    fontFamily: "Roboto",
    color: "#FFF",
    fontWeight: "bold",
  },
});
