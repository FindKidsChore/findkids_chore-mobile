import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  Dimensions,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { HapticTouchableOpacity as TouchableOpacity } from "../../src/components/ui/HapticTouchableOpacity";
import { Colors } from "../../src/constants/Colors";
import { MockAvatars } from "../../src/constants/MockAvatars";
import {
  useFamilyControllerCreateFamilyMember,
  getFamilyControllerGetFamilyDetailsQueryKey,
} from "../../src/api/family-management/family-management";
import { ensureUploadedUrl } from "../../src/api/upload";
import { useQueryClient } from "@tanstack/react-query";
import * as Haptics from "expo-haptics";
import { useFamilyStore } from "../../src/store/useFamilyStore";

const { width } = Dimensions.get("window");
const ICON_SIZE = 64;

export default function OnboardingStep3Screen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{
    kidName: string;
    kidBirthday: string;
  }>();

  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState<string | null>(
    null,
  );
  const [isUploading, setIsUploading] = useState(false);
  const setPendingOnboardingInvite = useFamilyStore(
    (state) => state.setPendingOnboardingInvite,
  );

  const { mutate: createMember, isPending } =
    useFamilyControllerCreateFamilyMember({
      mutation: {
        onSuccess: (data) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          queryClient.invalidateQueries({
            queryKey: getFamilyControllerGetFamilyDetailsQueryKey(),
          });
          if (data.id) {
            setPendingOnboardingInvite({
              kidId: data.id,
              kidName: params.kidName || "",
            });
          }
          router.replace("/(parent)/approval");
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

  const handleSelectAvatar = (url: string) => {
    setSelectedAvatarUrl(url);
  };

  const handleCameraPress = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Cấp quyền Camera",
        "Bạn cần cấp quyền sử dụng camera để chụp ảnh!",
      );
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled && result.assets?.length > 0) {
      setSelectedAvatarUrl(result.assets[0].uri);
    }
  };

  const handleLibraryPress = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Cấp quyền Thư viện",
        "Bạn cần cấp quyền truy cập thư viện ảnh!",
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled && result.assets?.length > 0) {
      setSelectedAvatarUrl(result.assets[0].uri);
    }
  };

  const handleDone = async () => {
    if (!params.kidName) {
      Alert.alert("Lỗi", "Thiếu tên bé, vui lòng quay lại");
      return;
    }
    try {
      setIsUploading(true);
      const finalAvatarUrl = await ensureUploadedUrl(
        selectedAvatarUrl,
        "avatars",
        {
          category: "avatar",
        },
      );
      createMember({
        data: {
          name: params.kidName,
          role: "KID",
          birthday: params.kidBirthday || new Date().toISOString(),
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

  const isBusy = isUploading || isPending;

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 20) }]}>
      {/* Header */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          disabled={isBusy}
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <Ionicons
            name="chevron-back"
            size={22}
            color={Colors.parent.secondary}
          />
        </TouchableOpacity>
        <View style={{ flex: 1 }} />
        <TouchableOpacity
          style={[styles.doneBtn, isBusy && styles.doneBtnDisabled]}
          onPress={handleDone}
          disabled={isBusy}
          accessibilityRole="button"
          accessibilityLabel="Hoàn thành"
        >
          {isBusy ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Text style={styles.doneBtnText}>Xong</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Top Gray Section */}
      <View style={styles.topSection}>
        <Text style={styles.stepLabel}>BƯỚC 3 TRÊN 3</Text>
        <Text style={styles.title}>Chọn Ảnh Hồ Sơ Của Bé</Text>
        <Text style={styles.subtitle}>
          Chọn một ảnh đại diện hoặc tải ảnh lên để cá nhân hóa hồ sơ của bé nhà
          bạn
        </Text>

        {/* Preview Avatar */}
        <View style={styles.bigIconContainer}>
          {selectedAvatarUrl ? (
            <Image source={{ uri: selectedAvatarUrl }} style={styles.bigIcon} />
          ) : (
            <Ionicons name="person" size={44} color={Colors.parent.primary} />
          )}
        </View>

        {/* Camera / Library Buttons */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={handleCameraPress}
            accessibilityRole="button"
            accessibilityLabel="Chụp ảnh"
          >
            <Feather
              name="camera"
              size={24}
              color="#6B7280"
              style={{ marginBottom: 4 }}
            />
            <Text style={styles.actionText}>Camera</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionBtn}
            onPress={handleLibraryPress}
            accessibilityRole="button"
            accessibilityLabel="Chọn từ thư viện ảnh"
          >
            <Feather
              name="image"
              size={24}
              color="#6B7280"
              style={{ marginBottom: 4 }}
            />
            <Text style={styles.actionText}>Thư viện ảnh</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Avatar Grid */}
      <View style={styles.bottomSection}>
        <FlatList
          data={MockAvatars}
          keyExtractor={(item) => item.id}
          numColumns={5}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const isSelected = selectedAvatarUrl === item.url;
            return (
              <TouchableOpacity
                style={[styles.iconItem, isSelected && styles.iconItemSelected]}
                onPress={() => handleSelectAvatar(item.url)}
                accessibilityRole="button"
                accessibilityLabel={`Chọn avatar ${item.id}`}
              >
                <Image source={{ uri: item.url }} style={styles.itemImage} />
              </TouchableOpacity>
            );
          }}
        />
      </View>
    </View>
  );
}

const NUM_COLS = 5;
const ITEM_MARGIN = 8;
const ITEM_SIZE = (width - 32 - ITEM_MARGIN * (NUM_COLS - 1)) / NUM_COLS;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  doneBtn: {
    backgroundColor: Colors.parent.secondary,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    minWidth: 60,
    alignItems: "center",
  },
  doneBtnDisabled: {
    backgroundColor: "#D1D5DB",
  },
  doneBtnText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "600",
  },
  topSection: {
    paddingHorizontal: 24,
    paddingBottom: 20,
    alignItems: "center",
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.parent.textMuted,
    letterSpacing: 0.5,
    marginBottom: 8,
    alignSelf: "flex-start",
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#000",
    lineHeight: 34,
    marginBottom: 10,
    alignSelf: "flex-start",
  },
  subtitle: {
    fontSize: 14,
    color: Colors.parent.textMuted,
    lineHeight: 20,
    marginBottom: 20,
    alignSelf: "flex-start",
  },
  bigIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
    marginBottom: 20,
    overflow: "hidden",
  },
  bigIcon: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
    resizeMode: "contain",
  },
  actionRow: {
    flexDirection: "row",
    gap: 16,
  },
  actionBtn: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF",
    width: 120,
    paddingVertical: 12,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
  actionText: {
    fontSize: 13,
    color: "#374151",
    marginTop: 4,
    fontWeight: "500",
  },
  bottomSection: {
    flex: 1,
    backgroundColor: "#FFF",
    marginHorizontal: 16,
    borderRadius: 24,
    overflow: "hidden",
  },
  listContent: {
    padding: 16,
    paddingBottom: 24,
  },
  iconItem: {
    width: ITEM_SIZE,
    height: ITEM_SIZE,
    borderRadius: ITEM_SIZE / 2,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    margin: ITEM_MARGIN / 2,
  },
  iconItemSelected: {
    borderColor: Colors.parent.primary,
    borderWidth: 2.5,
  },
  itemImage: {
    width: "85%",
    height: "85%",
    resizeMode: "cover",
  },
});
