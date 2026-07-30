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
  Keyboard,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import { Colors } from "../../constants/Colors";
import {
  useFamilyControllerCreateFamilyMember,
  getFamilyControllerGetFamilyDetailsQueryKey,
} from "../../api/family-management/family-management";
import { useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { IconPickerModal } from "../chores/IconPickerModal";
import { DatePickerModal } from "../ui/DatePickerModal";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import { MockAvatars } from "../../constants/MockAvatars";
import { pickImageFromLibrary, ensureUploadedUrl } from "../../api/upload";

interface CreateKidProfileModalProps {
  visible: boolean;
  onClose: () => void;
}

export function CreateKidProfileModal({
  visible,
  onClose,
}: CreateKidProfileModalProps) {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [birthday, setBirthday] = useState<Date | null>(null);
  const [isCalendarVisible, setIsCalendarVisible] = useState(false);
  const [isIconPickerVisible, setIsIconPickerVisible] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleSelectIcon = (urlOrLocalUri: string) => {
    // 1. Chỉ lưu đường dẫn xem trước cục bộ (Preview UI), chưa upload S3 ngay để tránh lãng phí
    setAvatarUrl(urlOrLocalUri);
  };

  const handleAvatarPress = () => {
    Keyboard.dismiss();
    setIsIconPickerVisible(true);
  };

  const { mutate: createMember, isPending } =
    useFamilyControllerCreateFamilyMember({
      mutation: {
        onSuccess: () => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          queryClient.invalidateQueries({
            queryKey: getFamilyControllerGetFamilyDetailsQueryKey(),
          });
          resetForm();
          onClose();
        },
        onError: (error: any) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          Alert.alert(
            "Lỗi",
            error?.response?.data?.message || "Có lỗi xảy ra khi tạo hồ sơ bé",
          );
        },
      },
    });

  const resetForm = () => {
    setName("");
    setBirthday(null);
    setAvatarUrl(null);
    setIsUploading(false);
  };

  const handleClose = () => {
    if (name || avatarUrl || birthday) {
      Alert.alert(
        "Hủy bỏ",
        "Bạn có chắc chắn muốn thoát? Các thay đổi sẽ không được lưu.",
        [
          { text: "Không", style: "cancel" },
          {
            text: "Thoát",
            style: "destructive",
            onPress: () => {
              resetForm();
              onClose();
            },
          },
        ],
      );
    } else {
      resetForm();
      onClose();
    }
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập tên bé");
      return;
    }
    if (!birthday) {
      Alert.alert("Lỗi", "Vui lòng chọn ngày sinh");
      return;
    }

    try {
      setIsUploading(true);
      const finalAvatarUrl = await ensureUploadedUrl(avatarUrl, "avatars", {
        category: "avatar",
      });

      createMember({
        data: {
          name: name.trim(),
          role: "KID",
          birthday: birthday.toISOString(),
          avatarUrl: finalAvatarUrl,
        } as any,
      });
    } catch (error: any) {
      Alert.alert(
        "Lỗi Tải Ảnh",
        error?.message || "Không thể tải ảnh lên hệ thống. Vui lòng thử lại!",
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
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={[styles.header, { paddingTop: Math.max(insets.top, 16) }]}>
          <TouchableOpacity onPress={handleClose} style={styles.headerBtn}>
            <Text style={styles.cancelText}>Hủy</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Hồ sơ bé mới</Text>
          <TouchableOpacity
            style={styles.headerBtn}
            disabled={!name || isPending || isUploading}
            onPress={handleCreate}
          >
            <Text
              style={[
                styles.addText,
                name && !isPending && !isUploading ? styles.addTextActive : {},
              ]}
            >
              {isUploading
                ? "Đang tải ảnh..."
                : isPending
                  ? "Đang tạo..."
                  : "Thêm"}
            </Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.modalScroll}
          contentContainerStyle={[
            styles.modalContent,
            { paddingBottom: Math.max(insets.bottom + 16, 40) },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Icon Selection */}
          <View style={styles.iconSelection}>
            <TouchableOpacity
              style={styles.iconCircle}
              onPress={handleAvatarPress}
              disabled={isUploading}
            >
              {avatarUrl ? (
                <Image
                  source={{ uri: avatarUrl }}
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 40,
                    resizeMode: "cover",
                  }}
                />
              ) : (
                <Ionicons
                  name="person"
                  size={40}
                  color={Colors.parent.primary}
                />
              )}
              <View style={styles.editIconBadge}>
                <Ionicons
                  name={isUploading ? "sync-outline" : "pencil"}
                  size={12}
                  color="#FFF"
                />
              </View>
            </TouchableOpacity>
          </View>

          {/* Input Group */}
          <View style={styles.inputGroup}>
            <View style={styles.inputRow}>
              <TextInput
                style={[styles.textInput, { fontWeight: "500" }]}
                placeholder="Tên của bé"
                placeholderTextColor={Colors.parent.textMuted}
                value={name}
                onChangeText={setName}
                returnKeyType="done"
              />
            </View>
            <View style={styles.divider} />
            <TouchableOpacity
              style={styles.inputRow}
              onPress={() => {
                Keyboard.dismiss();
                setIsCalendarVisible(true);
              }}
            >
              <Text style={styles.rowLabel}>Ngày sinh</Text>
              <View style={styles.valueRow}>
                <Text
                  style={[
                    styles.valueText,
                    !birthday && { color: Colors.parent.textMuted },
                  ]}
                >
                  {birthday
                    ? format(birthday, "dd/MM/yyyy", { locale: vi })
                    : "Chọn ngày sinh"}
                </Text>
                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={Colors.parent.textMuted}
                />
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <IconPickerModal
        visible={isIconPickerVisible}
        onClose={() => setIsIconPickerVisible(false)}
        selectedIconUrl={avatarUrl}
        onSelectIcon={handleSelectIcon}
        customIcons={MockAvatars}
      />

      <DatePickerModal
        visible={isCalendarVisible}
        onClose={() => setIsCalendarVisible(false)}
        selectedDate={birthday}
        onSelectDate={setBirthday}
        minYear={2008}
        maxYear={new Date().getFullYear()}
        title="Chọn Năm Sinh Bé"
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: "#F3F4F6",
  },
  headerBtn: {
    padding: 8,
    minWidth: 70,
  },
  cancelText: {
    fontSize: 17,
    color: Colors.parent.secondary,
  },
  addText: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#9CA3AF",
    textAlign: "right",
  },
  addTextActive: {
    color: Colors.parent.secondary,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: Colors.parent.text,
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
    marginBottom: 12,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    position: "relative",
  },
  editIconBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: Colors.parent.primary,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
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
    height: 56,
    paddingHorizontal: 16,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.parent.text,
    height: "100%",
  },
  rowLabel: {
    fontSize: 16,
    color: Colors.parent.text,
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  valueText: {
    fontSize: 16,
    color: Colors.parent.text,
    marginRight: 4,
  },
  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginLeft: 16,
  },
});
