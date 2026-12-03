import { useTranslation } from "../src/i18n/useTranslation";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  Switch,
  Alert,
} from "react-native";
import { HapticTouchableOpacity as TouchableOpacity } from "../src/components/ui/HapticTouchableOpacity";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";
import { Colors } from "../src/constants/Colors";
import { InviteCodeModal } from "../src/components/profile/InviteCodeModal";
import {
  useFamilyControllerGetFamilyDetails,
  useFamilyControllerUpdateKidProfile,
} from "../src/api/family-management/family-management";

export default function KidProfileScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();
  const kidId = (params.kidId as string) || (params.id as string) || "";
  const kidName = (params.name as string) || "Bé Bo";
  const avatarUrl =
    (params.avatarUrl as string) || "https://ui-avatars.com/api/?name=Bé+Bo";
  const status = (params.status as string) || "PENDING";

  const { data: familyData, refetch } = useFamilyControllerGetFamilyDetails();
  const updateKidMutation = useFamilyControllerUpdateKidProfile();

  const allMembers =
    (familyData as any)?.users || (familyData as any)?.members || [];
  const currentKid = allMembers.find((m: any) => m.id === kidId);
  const isVoiceOverEnabled = currentKid?.isVoiceOver ?? false;

  const handleToggleVoiceOver = (val: boolean) => {
    if (!kidId) return;
    updateKidMutation.mutate(
      {
        childId: kidId,
        data: { isVoiceOver: val } as any,
      },
      {
        onSuccess: () => refetch(),
      },
    );
  };

  const [isInviteModalVisible, setIsInviteModalVisible] = useState(false);

  const handleDelete = () => {
    Alert.alert(
      t("family.deleteProfile"),
      t("family.deleteConfirm"),
      [
        { text: t("common.cancel"), style: "cancel" },
        {
          text: t("common.delete"),
          style: "destructive",
          onPress: () => {
            router.back();
          },
        },
      ],
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View
        style={[styles.header, { paddingTop: Math.max(insets.top, 16) + 12 }]}
      >
        <TouchableOpacity
          style={styles.headerLeft}
          onPress={() => router.back()}
        >
          <Ionicons
            name="chevron-back"
            size={24}
            color={Colors.parent.secondary}
          />
          <Text
            style={[styles.headerBtnText, { color: Colors.parent.secondary }]}
          >
            {t("common.back")}
          </Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{t("family.kidProfile")}</Text>

        <View style={styles.headerRight} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Avatar Section */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrapper}>
            <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
            <TouchableOpacity style={styles.editAvatarBtn} activeOpacity={0.8}>
              <Ionicons name="pencil" size={14} color="#FFF" />
            </TouchableOpacity>
          </View>
          {status === "PENDING" && (
            <View style={styles.pendingBadgeLarge}>
              <Text style={styles.pendingBadgeTextLarge}>{t("family.pendingInvite")}</Text>
            </View>
          )}
        </View>

        {/* Info Card */}
        <View style={styles.card}>
          <TouchableOpacity
            style={styles.row}
            activeOpacity={0.7}
            onPress={() =>
              Alert.alert(
                t("settings.notifications"),
                t("family.nameComingSoon"),
              )
            }
          >
            <Text style={styles.rowLabel}>{t("family.childName")}</Text>
            <View style={styles.rowRight}>
              <Text style={styles.rowValue}>{kidName}</Text>
              <Feather name="edit-2" size={16} color="#C7C7CC" />
            </View>
          </TouchableOpacity>
          <View style={styles.divider} />
          <TouchableOpacity
            style={styles.row}
            activeOpacity={0.7}
            onPress={() =>
              Alert.alert(
                t("settings.notifications"),
                t("family.birthdayComingSoon"),
              )
            }
          >
            <Text style={styles.rowLabel}>{t("common.birthday")}</Text>
            <View style={styles.rowRight}>
              <Text style={styles.rowValue}>15/08/2015</Text>
              <Feather name="edit-2" size={16} color="#C7C7CC" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Settings Card */}
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>{t("family.voiceOver")}</Text>
            <View style={{ height: 32, justifyContent: "center" }}>
              <Switch
                value={isVoiceOverEnabled}
                onValueChange={handleToggleVoiceOver}
                trackColor={{ false: "#E5E5EA", true: Colors.parent.primary }}
                thumbColor="#FFF"
                style={{ alignSelf: "center" }}
              />
            </View>
          </View>
          <View style={styles.divider} />
          <TouchableOpacity
            style={styles.row}
            activeOpacity={0.7}
            disabled={!kidId}
            onPress={() =>
              router.push({ pathname: "/kid-statistics", params: { kidId } })
            }
          >
            <Text style={styles.rowLabel}>{t("family.viewStats")}</Text>
            <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.row}
            activeOpacity={0.7}
            onPress={() => setIsInviteModalVisible(true)}
          >
            <Text style={styles.rowLabel}>{t("family.inviteCode")}</Text>
            <Ionicons name="chevron-forward" size={20} color="#C7C7CC" />
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />

        {/* Delete Button */}
        <TouchableOpacity
          style={styles.deleteBtn}
          activeOpacity={0.8}
          onPress={handleDelete}
        >
          <Text style={styles.deleteBtnText}>{t("family.deleteChild")}</Text>
        </TouchableOpacity>
      </ScrollView>

      <InviteCodeModal
        visible={isInviteModalVisible}
        onClose={() => setIsInviteModalVisible(false)}
        kidName={kidName}
        kidId={kidId}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F2F7",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  headerLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  headerBtnText: {
    fontSize: 16,
    fontWeight: "500",
    marginLeft: -4,
  },
  headerTitle: {
    flex: 2,
    textAlign: "center",
    fontSize: 17,
    fontWeight: "600",
    color: "#000",
  },
  headerRight: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 32,
    paddingBottom: 60,
  },
  avatarSection: {
    alignItems: "center",
    marginBottom: 32,
  },
  avatarWrapper: {
    position: "relative",
    padding: 4,
    borderRadius: 60,
    backgroundColor: "#FFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  editAvatarBtn: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#8DC63F",
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#FFF",
  },
  pendingBadgeLarge: {
    backgroundColor: "#FF7A00",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    marginTop: 12,
  },
  pendingBadgeTextLarge: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    marginBottom: 24,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    minHeight: 52,
  },
  rowLabel: {
    fontSize: 16,
    color: "#000",
    fontWeight: "500",
  },
  rowRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  rowValue: {
    fontSize: 16,
    color: "#8E8E93",
    marginRight: 8,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#E5E5EA",
    marginLeft: 16,
  },
  deleteBtn: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  deleteBtnText: {
    fontSize: 16,
    color: "#FF3B30",
    fontWeight: "500",
  },
});
