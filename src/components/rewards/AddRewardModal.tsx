import { useTranslation } from "../../i18n/useTranslation";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  ScrollView,
  Image,
  Platform,
  Alert,
  KeyboardAvoidingView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, Entypo } from "@expo/vector-icons";
import { Typography } from "../../constants/Typography";
import { Colors } from "../../constants/Colors";
import {
  useShopControllerCreateCustomReward,
  useShopControllerUpdateCustomReward,
  useShopControllerDeleteCustomReward,
  getShopControllerGetShopItemsQueryKey,
} from "../../api/shop-inventory/shop-inventory";
import { useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { IconPickerModal } from "../chores/IconPickerModal";
import { KidSelector } from "../chores/KidSelector";
import { DropdownMenu } from "../ui/DropdownMenu";
import { ensureUploadedUrl } from "../../api/upload";
import { CreateShopItemDtoType } from "../../api/endpoints.schemas";
import { Picker } from "@react-native-picker/picker";

export interface AddRewardModalProps {
  visible: boolean;
  onClose: () => void;
  onBack?: () => void;
  onSuccess?: () => void;
  editId?: string;
  initialName?: string;
  initialIconUrl?: string | null;
  initialPoints?: number;
  initialKidId?: string | null;
  initialRenewalType?: string;
  initialCustomRenewalDays?: number;
  kids?: any[];
  isReadOnly?: boolean;
}

const RENEWAL_OPTIONS = [
  { label: "Không có", value: "NONE" },
  { label: "Bất cứ lúc nào", value: "ANYTIME" },
  { label: "Mỗi ngày", value: "DAILY" },
  { label: "Mỗi tuần", value: "WEEKLY" },
  { label: "Tùy chỉnh", value: "CUSTOM" },
];

export function AddRewardModal({
  visible,
  onClose,
  onBack,
  onSuccess,
  editId,
  initialName = "",
  initialIconUrl = null,
  initialPoints = 1,
  initialKidId = null,
  initialRenewalType = "NONE",
  initialCustomRenewalDays = 1,
  kids = [],
  isReadOnly = false,
}: AddRewardModalProps) {
  const { t } = useTranslation();
  const [rewardName, setRewardName] = useState(initialName);
  const [targetKidId, setTargetKidId] = useState(initialKidId);
  const [points, setPoints] = useState(initialPoints);
  const [selectedIconUrl, setSelectedIconUrl] = useState<string | null>(
    initialIconUrl,
  );
  const [isIconPickerVisible, setIsIconPickerVisible] = useState(false);

  // Renewal Time (UI Only for now)
  const [isRenewalMenuVisible, setIsRenewalMenuVisible] = useState(false);
  const [renewalTime, setRenewalTime] = useState<string>(
    initialRenewalType || "NONE",
  );
  const [customDays, setCustomDays] = useState(initialCustomRenewalDays || 1);
  const ITEM_HEIGHT = 44;

  const [isUploading, setIsUploading] = useState(false);
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const createMutation = useShopControllerCreateCustomReward();
  const updateMutation = useShopControllerUpdateCustomReward();
  const deleteMutation = useShopControllerDeleteCustomReward();

  const isPending =
    createMutation.isPending ||
    updateMutation.isPending ||
    deleteMutation.isPending;

  // Reset form when opened with new initial values
  React.useEffect(() => {
    if (visible) {
      setRewardName(initialName);
      setPoints(initialPoints);
      setSelectedIconUrl(initialIconUrl);
      setRenewalTime(initialRenewalType || "NONE");
      setCustomDays(initialCustomRenewalDays || 1);
      setTargetKidId(initialKidId);
    }
  }, [
    visible,
    initialName,
    initialIconUrl,
    initialPoints,
    initialKidId,
    initialRenewalType,
    initialCustomRenewalDays,
  ]);

  const resetForm = () => {
    setRewardName("");
    setPoints(1);
    setSelectedIconUrl(null);
    setRenewalTime("NONE");
    setCustomDays(1);
    setTargetKidId(initialKidId);
    setIsUploading(false);
  };

  const handleIncrementPoints = () => {
    Haptics.selectionAsync();
    setPoints((p) => p + 1);
  };

  const handleDecrementPoints = () => {
    if (points > 1) {
      Haptics.selectionAsync();
      setPoints((p) => p - 1);
    }
  };

  const handleClose = () => {
    if (
      rewardName !== initialName ||
      points !== initialPoints ||
      selectedIconUrl !== initialIconUrl ||
      targetKidId !== initialKidId
    ) {
      Alert.alert(t("rewards.discard"), t("rewards.discardConfirm"), [
        { text: t("common.no"), style: "cancel" },
        {
          text: t("common.yes"),
          style: "destructive",
          onPress: () => {
            resetForm();
            if (onBack) onBack();
            else onClose();
          },
        },
      ]);
    } else {
      resetForm();
      if (onBack) onBack();
      else onClose();
    }
  };

  const handleDelete = () => {
    if (!editId) return;
    Alert.alert(t("rewards.delete"), t("rewards.deleteConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.delete"),
        style: "destructive",
        onPress: () => {
          deleteMutation.mutate(
            { id: editId },
            {
              onSuccess: () => {
                Haptics.notificationAsync(
                  Haptics.NotificationFeedbackType.Success,
                );
                queryClient.invalidateQueries({
                  queryKey: getShopControllerGetShopItemsQueryKey(),
                });
                resetForm();
                onClose();
                if (onSuccess) onSuccess();
              },
              onError: (err: any) => {
                Alert.alert(
                  t("common.error"),
                  err?.response?.data?.message || t("rewards.deleteError"),
                );
              },
            },
          );
        },
      },
    ]);
  };

  const handleCreate = async () => {
    if (!rewardName || points <= 0 || !targetKidId) {
      Alert.alert(t("common.error"), t("rewards.requiredFields"));
      return;
    }

    try {
      setIsUploading(true);
      const finalIconUrl = await ensureUploadedUrl(selectedIconUrl, "rewards", {
        category: "reward_icon",
      });

      const data = {
        name: rewardName.trim(),
        type: CreateShopItemDtoType.REAL_REWARD,
        priceStars: points,
        imageUrl: finalIconUrl || "", // API expects string, might need to provide a default if empty
        targetKidId: targetKidId,
        renewalType: renewalTime as any,
        customRenewalDays: renewalTime === "CUSTOM" ? customDays : undefined,
      };

      const onSuccessCallback = () => {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        queryClient.invalidateQueries({
          queryKey: getShopControllerGetShopItemsQueryKey(),
        });
        resetForm();
        onClose();
        if (onSuccess) onSuccess();
      };

      const onErrorCallback = (err: any) => {
        Alert.alert(
          t("common.error"),
          err?.response?.data?.message || t("rewards.saveError"),
        );
        console.error(err);
      };

      if (editId) {
        updateMutation.mutate(
          { id: editId, data },
          { onSuccess: onSuccessCallback, onError: onErrorCallback },
        );
      } else {
        createMutation.mutate(
          { data },
          { onSuccess: onSuccessCallback, onError: onErrorCallback },
        );
      }
    } catch (error: any) {
      Alert.alert(
        t("common.photoError"),
        error?.message || t("common.uploadError"),
      );
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View style={styles.modalContainer}>
          {/* Header */}
          <View
            style={[
              styles.modalHeader,
              { paddingTop: Math.max(insets.top, 16) },
            ]}
          >
            <TouchableOpacity
              haptic={false}
              onPress={handleClose}
              style={styles.headerBtn}
            >
              <Text style={styles.cancelText}>
                {isReadOnly ? t("common.close") : t("common.back")}
              </Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>
              {isReadOnly
                ? t("rewards.details")
                : editId
                  ? t("rewards.edit")
                  : t("rewards.addLabel")}
            </Text>
            {!isReadOnly && (
              <TouchableOpacity
                style={styles.headerBtn}
                disabled={!rewardName || isPending || isUploading}
                onPress={handleCreate}
              >
                <Text
                  style={[
                    styles.addText,
                    rewardName && !isPending && !isUploading
                      ? styles.addTextActive
                      : {},
                  ]}
                >
                  {isUploading
                    ? t("common.loading")
                    : isPending
                      ? t("common.saving")
                      : editId
                        ? t("common.save")
                        : t("common.add")}
                </Text>
              </TouchableOpacity>
            )}
            {isReadOnly && <View style={styles.headerBtn} />}
          </View>

          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={[
              styles.modalContent,
              { paddingBottom: Math.max(insets.bottom + 16, 40) },
            ]}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode={
              Platform.OS === "ios" ? "interactive" : "on-drag"
            }
          >
            {/* Icon Selection */}
            <View style={styles.iconSelection}>
              <TouchableOpacity
                haptic={false}
                style={styles.iconCircle}
                onPress={() => !isReadOnly && setIsIconPickerVisible(true)}
                disabled={isReadOnly}
              >
                {selectedIconUrl ? (
                  <Image
                    source={{ uri: selectedIconUrl }}
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: 40,
                      resizeMode: "cover",
                    }}
                  />
                ) : (
                  <Ionicons
                    name="gift"
                    size={40}
                    color={Colors.parent.primary}
                  />
                )}
                {!isReadOnly && (
                  <View style={styles.editIconBadge}>
                    <Ionicons name="pencil" size={12} color="#FFF" />
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {/* Input Name */}
            <View
              style={[
                styles.inputGroup,
                { borderColor: "#FFB020", borderWidth: 1 },
              ]}
            >
              <View style={styles.inputRow}>
                <TextInput
                  style={[styles.textInput, { fontWeight: "500" }]}
                  placeholder={t("rewards.example")}
                  placeholderTextColor={Colors.parent.textMuted}
                  value={rewardName}
                  onChangeText={setRewardName}
                  numberOfLines={1}
                  multiline={false}
                  editable={!isReadOnly}
                />
              </View>
              {/* Chọn bé */}
              {!isReadOnly && (
                <KidSelector
                  kids={kids}
                  selectedKidId={targetKidId}
                  initialKidId={initialKidId}
                  onSelectKid={setTargetKidId}
                />
              )}
            </View>

            {/* Points Section */}
            <Text style={styles.sectionLabel}>{t("rewards.cost")}</Text>
            <View style={styles.pointsRow}>
              <TouchableOpacity
                style={styles.pointBtn}
                activeOpacity={1}
                onPress={handleDecrementPoints}
                disabled={isReadOnly}
              >
                <Entypo
                  name="minus"
                  size={24}
                  color={
                    isReadOnly
                      ? Colors.parent.textMuted
                      : Colors.parent.textMuted
                  }
                />
              </TouchableOpacity>

              <View style={styles.pointValueBox}>
                <Text style={styles.pointValue}>{points}</Text>
                <Ionicons name="star" size={20} color={Colors.parent.warning} />
              </View>

              <TouchableOpacity
                style={styles.pointBtn}
                activeOpacity={1}
                onPress={handleIncrementPoints}
                disabled={isReadOnly}
              >
                <Entypo
                  name="plus"
                  size={24}
                  color={
                    isReadOnly ? Colors.parent.textMuted : Colors.parent.success
                  }
                />
              </TouchableOpacity>
            </View>

            {/* Renewal Time */}
            <View style={styles.inputGroup}>
              <TouchableOpacity
                haptic={false}
                style={styles.inputRow}
                activeOpacity={isReadOnly ? 1 : 0.2}
                onPress={() => {
                  if (!isReadOnly) setIsRenewalMenuVisible(true);
                }}
              >
                <Text style={styles.rowLabel}>{t("rewards.gracePeriod")}</Text>
                <View style={styles.valueWithIcon}>
                  <Text style={styles.valueText}>
                    {RENEWAL_OPTIONS.find((opt) => opt.value === renewalTime)
                      ?.label || ""}
                  </Text>
                  <Ionicons
                    name="chevron-expand"
                    size={16}
                    color={Colors.parent.textMuted}
                  />
                </View>
              </TouchableOpacity>

              {renewalTime === "CUSTOM" && (
                <View style={styles.customDaysContainer}>
                  <View style={styles.customDaysHeader}>
                    <Text style={styles.customDaysHeaderText}>
                      {customDays} {t("common.day")}
                    </Text>
                  </View>
                  <View style={styles.pickerWrapper}>
                    <Picker
                      enabled={!isReadOnly}
                      selectedValue={customDays}
                      onValueChange={(itemValue) => {
                        setCustomDays(itemValue);
                        if (Platform.OS === "ios") {
                          Haptics.selectionAsync();
                        }
                      }}
                    >
                      {Array.from({ length: 30 }).map((_, i) => {
                        const day = i + 1;
                        return (
                          <Picker.Item
                            key={day}
                            label={`${day} Ngày`}
                            value={day}
                          />
                        );
                      })}
                    </Picker>
                  </View>
                </View>
              )}
            </View>
            <Text style={styles.hintText}>
              {renewalTime === "NONE"
                ? t("rewards.onePerAccount")
                : renewalTime === "ANYTIME"
                  ? t("rewards.unlimited")
                  : renewalTime === "DAILY"
                    ? t("rewards.oncePerDay")
                    : renewalTime === "WEEKLY"
                      ? t("rewards.oncePerWeek")
                      : `Bé chỉ được phép mua phần thưởng này 1 lần mỗi ${customDays} ngày.`}
            </Text>

            {editId && !isReadOnly && (
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={handleDelete}
                disabled={deleteMutation.isPending}
              >
                <Text style={styles.deleteBtnText}>
                  {deleteMutation.isPending
                    ? t("common.deleting")
                    : t("rewards.delete")}
                </Text>
              </TouchableOpacity>
            )}

            <View style={{ height: 40 }} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>

      <IconPickerModal
        visible={isIconPickerVisible}
        onClose={() => setIsIconPickerVisible(false)}
        selectedIconUrl={selectedIconUrl}
        onSelectIcon={(url) => {
          setSelectedIconUrl(url);
          setIsIconPickerVisible(false);
        }}
      />

      <DropdownMenu
        visible={isRenewalMenuVisible}
        onClose={() => setIsRenewalMenuVisible(false)}
        options={RENEWAL_OPTIONS}
        selectedValue={renewalTime}
        onSelect={setRenewalTime}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: "#F8FAFC",
  },
  headerBtn: {
    padding: 8,
    minWidth: 60,
    minHeight: 44,
    maxWidth: "32%",
    justifyContent: "center",
  },
  cancelText: {
    ...Typography.bodyLarge,
    color: Colors.parent.secondary,
  },
  addText: {
    ...Typography.bodyLarge,
    color: "#9CA3AF",
    fontWeight: "bold",
    textAlign: "right",
  },
  addTextActive: {
    color: Colors.parent.secondary,
  },
  modalTitle: {
    flex: 1,
    textAlign: "center",
    ...Typography.h3,
    color: Colors.parent.text,
    fontSize: 18,
    fontWeight: "bold",
  },
  modalScroll: {
    flex: 1,
  },
  modalContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },

  iconSelection: {
    alignItems: "center",
    marginTop: 4,
    marginBottom: 24,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  editIconBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: Colors.parent.primary,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFF",
  },

  inputGroup: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    marginBottom: 16,
    overflow: "hidden",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    minHeight: 56,
    paddingVertical: 8,
    gap: 12,
  },
  textInput: {
    flex: 1,
    minHeight: 40,
    paddingVertical: 8,
    ...Typography.bodyLarge,
    color: Colors.parent.text,
  },
  rowLabel: {
    flexShrink: 1,
    ...Typography.bodyLarge,
    color: Colors.parent.text,
    fontWeight: "500",
  },
  valueWithIcon: {
    flexShrink: 1,
    maxWidth: "48%",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  valueText: {
    flexShrink: 1,
    ...Typography.bodyMedium,
    color: Colors.parent.textMuted,
  },

  sectionLabel: {
    ...Typography.bodySmall,
    color: "#94A3B8",
    fontWeight: "bold",
    marginBottom: 8,
    marginLeft: 4,
    textTransform: "uppercase",
  },
  pointsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  pointBtn: {
    width: 48,
    height: 48,
    backgroundColor: "#FFF",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  pointValueBox: {
    flex: 1,
    height: 48,
    backgroundColor: "#FFF",
    borderRadius: 12,
    marginHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  pointValue: {
    ...Typography.h2,
    color: Colors.parent.text,
    fontSize: 20,
  },

  hintText: {
    ...Typography.bodySmall,
    color: Colors.parent.textMuted,
    marginLeft: 4,
    marginTop: -8,
  },
  customDaysContainer: {
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  customDaysHeader: {
    paddingVertical: 12,
    alignItems: "flex-end",
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  customDaysHeaderText: {
    ...Typography.bodyMedium,
    color: Colors.parent.secondary,
    fontWeight: "bold",
  },
  pickerWrapper: {
    height: 132, // 3 items visible (44 * 3)
    position: "relative",
    backgroundColor: "#FFF",
  },
  pickerSelection: {
    position: "absolute",
    top: 44,
    left: 16,
    right: 16,
    height: 44,
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
    zIndex: 0,
  },
  pickerItem: {
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  pickerItemText: {
    fontSize: 20,
    width: 60,
    textAlign: "center",
    color: "#64748B",
  },
  pickerItemLabel: {
    fontSize: 18,
    width: 80,
    color: "#64748B",
  },
  pickerItemTextSelected: {
    color: "#0F172A",
    fontWeight: "bold",
  },
  deleteBtn: {
    marginTop: 24,
    backgroundColor: "#FEE2E2",
    height: 56,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteBtnText: {
    ...Typography.bodyLarge,
    color: "#EF4444",
    fontWeight: "bold",
  },
});
