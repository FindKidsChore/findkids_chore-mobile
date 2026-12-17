import { useTranslation } from "../../src/i18n/useTranslation";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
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
import { getAuthControllerGetMeQueryKey } from "../../src/api/authentication/authentication";

const MAX_COLUMNS = 5;
const GRID_PADDING = 16;
const GRID_GAP = 8;
const MIN_AVATAR_SIZE = 44;

function AvatarImage({
  uri,
  preview = false,
}: {
  uri: string;
  preview?: boolean;
}) {
  const { t } = useTranslation();
  const [status, setStatus] = useState<"loading" | "loaded" | "error">(
    "loading",
  );
  const tint = Colors.parent.textMuted;

  if (status === "error" && preview) {
    return (
      <TouchableOpacity
        style={styles.previewRetry}
        accessibilityRole="button"
        accessibilityLabel={t("onboarding.reloadAvatars")}
        onPress={() => setStatus("loading")}
      >
        <Ionicons name="refresh" size={26} color={tint} />
        <Text style={styles.retryLabel}>{t("common.retry")}</Text>
      </TouchableOpacity>
    );
  }

  return (
    <>
      {status === "loading" && preview && (
        <ActivityIndicator
          color={Colors.parent.primary}
          accessibilityLabel={t("onboarding.loadingAvatars")}
        />
      )}
      {status !== "loaded" && !preview && (
        <Ionicons
          name={status === "error" ? "image-outline" : "person-outline"}
          size={20}
          color={tint}
        />
      )}
      {status !== "error" && (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          cachePolicy="memory-disk"
          onLoad={() => setStatus("loaded")}
          onError={() => setStatus("error")}
        />
      )}
    </>
  );
}

export default function OnboardingStep3Screen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{
    kidName: string;
    kidBirthday: string;
    parentAlias: string;
  }>();

  const [selectedAvatarUrl, setSelectedAvatarUrl] = useState<string | null>(
    null,
  );
  const [isUploading, setIsUploading] = useState(false);
  const [gridWidth, setGridWidth] = useState(0);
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
          void queryClient.invalidateQueries({
            queryKey: getAuthControllerGetMeQueryKey(),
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
            t("common.error"),
            error?.response?.data?.message ||
              t("onboarding.createProfileError"),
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
        t("common.cameraPermission"),
        t("common.cameraPermissionDetail"),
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
        t("common.libraryPermission"),
        t("common.libraryPermissionDetail"),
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
    if (!params.kidName || !params.kidBirthday || !params.parentAlias) {
      Alert.alert(t("common.error"), t("onboarding.goBack"));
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
          birthday: params.kidBirthday,
          parentAlias: params.parentAlias,
          avatarUrl: finalAvatarUrl,
        },
      });
    } catch (error: any) {
      Alert.alert(
        t("common.photoError"),
        error?.message || t("common.uploadError"),
      );
    } finally {
      setIsUploading(false);
    }
  };

  const isBusy = isUploading || isPending;
  const gridContentWidth = Math.max(0, gridWidth - 2 * GRID_PADDING);
  const columns = Math.max(
    1,
    Math.min(
      MAX_COLUMNS,
      Math.floor((gridContentWidth + GRID_GAP) / (MIN_AVATAR_SIZE + GRID_GAP)),
    ),
  );
  const avatarSize = Math.floor(
    (gridContentWidth - GRID_GAP * (columns - 1)) / columns,
  );

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 20) }]}>
      {/* Header */}
      <View style={styles.topBar}>
        <TouchableOpacity
          haptic={false}
          style={styles.backBtn}
          onPress={() => router.back()}
          disabled={isBusy}
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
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
          accessibilityLabel={t("common.done")}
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
        <Text style={styles.stepLabel}>{t("onboarding.step3")}</Text>
        <Text style={styles.title}>{t("onboarding.avatar")}</Text>
        <Text style={styles.subtitle}>{t("onboarding.avatarHelp")}</Text>

        {/* Preview Avatar */}
        <View style={styles.bigIconContainer}>
          {selectedAvatarUrl ? (
            <AvatarImage
              key={selectedAvatarUrl}
              uri={selectedAvatarUrl}
              preview
            />
          ) : (
            <Ionicons name="person" size={44} color={Colors.parent.primary} />
          )}
        </View>

        {/* Camera / Library Buttons */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            haptic={false}
            style={styles.actionBtn}
            onPress={handleCameraPress}
            accessibilityRole="button"
            accessibilityLabel={t("common.takePhoto")}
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
            haptic={false}
            style={styles.actionBtn}
            onPress={handleLibraryPress}
            accessibilityRole="button"
            accessibilityLabel={t("common.selectPhoto")}
          >
            <Feather
              name="image"
              size={24}
              color="#6B7280"
              style={{ marginBottom: 4 }}
            />
            <Text style={styles.actionText}>{t("common.photoLibrary")}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Avatar Grid */}
      <View
        style={styles.bottomSection}
        onLayout={({ nativeEvent }) => setGridWidth(nativeEvent.layout.width)}
      >
        {avatarSize > 0 && (
          <FlatList
            key={columns}
            data={MockAvatars}
            keyExtractor={(item) => item.id}
            extraData={selectedAvatarUrl}
            numColumns={columns}
            columnWrapperStyle={columns > 1 ? styles.avatarRow : undefined}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.listContent,
              { paddingBottom: GRID_PADDING + insets.bottom },
            ]}
            renderItem={({ item, index }) => {
              const isSelected = selectedAvatarUrl === item.url;
              return (
                <TouchableOpacity
                  style={[
                    styles.iconItem,
                    {
                      width: avatarSize,
                      height: avatarSize,
                      borderRadius: avatarSize / 2,
                    },
                    isSelected && styles.iconItemSelected,
                  ]}
                  onPress={() => handleSelectAvatar(item.url)}
                  accessibilityRole="button"
                  accessibilityLabel={`Chọn ảnh đại diện ${index + 1}`}
                  accessibilityState={{ selected: isSelected }}
                >
                  <AvatarImage uri={item.url} />
                </TouchableOpacity>
              );
            }}
          />
        )}
      </View>
    </View>
  );
}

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
  previewRetry: {
    alignSelf: "stretch",
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  retryLabel: {
    color: Colors.parent.textMuted,
    fontSize: 12,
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
    paddingHorizontal: GRID_PADDING,
    paddingTop: GRID_PADDING,
  },
  avatarRow: {
    gap: GRID_GAP,
  },
  iconItem: {
    borderWidth: 2,
    borderColor: "#E5E7EB",
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    marginBottom: GRID_GAP,
  },
  iconItemSelected: {
    borderColor: Colors.parent.primary,
  },
});
