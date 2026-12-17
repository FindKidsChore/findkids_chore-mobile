import { useTranslation } from "../src/i18n/useTranslation";
import { HapticTouchableOpacity as TouchableOpacity } from "../src/components/ui/HapticTouchableOpacity";
import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Platform,
  RefreshControl,
  Modal,
  Pressable,
} from "react-native";
import { useRouter, Stack } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CreateKidProfileModal } from "../src/components/profile/CreateKidProfileModal";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../src/constants/Colors";
import { useAuthStore } from "../src/store/useAuthStore";

import { useFamilyControllerGetFamilyDetails } from "../src/api/family-management/family-management";
import { AvatarImage } from "../src/components/ui/AvatarImage";

export default function FamilySettingsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [isAddMenuVisible, setIsAddMenuVisible] = useState(false);
  const openAfterDismiss = useRef<(() => void) | null>(null);

  const finishAddSelection = () => {
    const open = openAfterDismiss.current;
    openAfterDismiss.current = null;
    open?.();
  };

  const selectMember = (role: "PARENT" | "KID") => {
    openAfterDismiss.current = () => {
      if (role === "PARENT") router.push("/parent-profile");
      else setIsCreateModalVisible(true);
    };
    setIsAddMenuVisible(false);
    if (Platform.OS !== "ios") finishAddSelection();
  };
  const {
    name: authName,
    userId,
    parentAlias,
    avatarUrl: authAvatarUrl,
  } = useAuthStore();

  const {
    data: familyData,
    refetch,
    isRefetching,
  } = useFamilyControllerGetFamilyDetails();

  const allMembers =
    (familyData as any)?.users || (familyData as any)?.members || [];
  const adults = allMembers.filter((m: any) => m.role === "PARENT");
  const kids = allMembers.filter((m: any) => m.role === "KID");
  const canAddParent = adults.some(
    (adult: { id: string; isOwner?: boolean }) =>
      adult.id === userId && adult.isOwner,
  );

  const displayAdults =
    adults.length > 0
      ? adults
      : [
          {
            id: userId,
            name: parentAlias || authName || "User",
            avatarUrl: authAvatarUrl,
            role: "PARENT",
          },
        ];

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <TouchableOpacity
          haptic={false}
          style={styles.headerBtn}
          onPress={() => router.back()}
        >
          <Ionicons
            name="chevron-back"
            size={24}
            color={Colors.parent.secondary}
          />
          <Text style={styles.backText}>{t("common.back")}</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>{t("family.title")}</Text>

        <TouchableOpacity
          haptic={false}
          style={styles.headerBtnRight}
          accessibilityRole="button"
          onPress={() => setIsAddMenuVisible(true)}
        >
          <Text style={styles.addText}>{t("common.add")}</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={refetch}
            tintColor={Colors.parent.secondary}
            colors={[Colors.parent.secondary]}
          />
        }
      >
        {/* Người Lớn Section */}
        <Text style={styles.sectionTitle}>{t("family.adults")}</Text>
        <View style={styles.card}>
          {displayAdults.map((adult: any, index: number) => (
            <React.Fragment key={adult.id}>
              <TouchableOpacity
                haptic={false}
                style={styles.userRow}
                activeOpacity={0.7}
                accessibilityRole="button"
                disabled={!adult.id}
                onPress={() =>
                  router.push({
                    pathname: "/parent-profile",
                    params: { parentId: adult.id },
                  })
                }
              >
                <View style={styles.avatarPlaceholder}>
                  <AvatarImage
                    uri={adult.avatarUrl}
                    fallback={
                      <Ionicons name="person" size={20} color="#d1d1d6" />
                    }
                  />
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>
                    {adult.displayName ?? adult.name}
                  </Text>
                  {adult.isOwner === true ? (
                    <View style={styles.ownerBadge}>
                      <Text style={styles.ownerBadgeText}>
                        {t("profile.familyOwner")}
                      </Text>
                    </View>
                  ) : adult.isOwner === false ? (
                    <Text style={styles.userRole}>
                      {t("profile.familyMember")}
                    </Text>
                  ) : null}
                </View>
              </TouchableOpacity>
              {index < displayAdults.length - 1 && (
                <View style={styles.divider} />
              )}
            </React.Fragment>
          ))}
        </View>

        {/* Em Bé Section */}
        <Text style={styles.sectionTitle}>{t("family.kids")}</Text>
        <View style={styles.card}>
          {kids.length > 0 ? (
            kids.map((kid: any, index: number) => {
              const avatar = kid.avatarUrl;
              return (
                <React.Fragment key={kid.id}>
                  <TouchableOpacity
                    haptic={false}
                    style={styles.userRow}
                    activeOpacity={0.7}
                    onPress={() =>
                      router.push({
                        pathname: "/kid-profile",
                        params: {
                          kidId: kid.id,
                          name: kid.name,
                          ...(avatar ? { avatarUrl: avatar } : {}),
                          status: kid.status || "PENDING",
                        },
                      })
                    }
                  >
                    <View style={styles.avatarPlaceholder}>
                      <AvatarImage
                        uri={avatar}
                        fallback={
                          <Ionicons name="person" size={20} color="#d1d1d6" />
                        }
                      />
                    </View>
                    <View style={styles.kidInfoRow}>
                      <Text style={styles.userName}>{kid.name}</Text>
                      {kid.status === "PENDING" && (
                        <View style={styles.pendingBadge}>
                          <Text style={styles.pendingBadgeText}>
                            {t("family.pending")}
                          </Text>
                        </View>
                      )}
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={20}
                      color="#c7c7cc"
                    />
                  </TouchableOpacity>
                  {index < kids.length - 1 && <View style={styles.divider} />}
                </React.Fragment>
              );
            })
          ) : (
            <View style={{ padding: 16, alignItems: "center" }}>
              <Text style={{ color: "#9CA3AF", fontSize: 14 }}>
                {t("family.noKids")}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      <Modal
        visible={isAddMenuVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsAddMenuVisible(false)}
        onDismiss={finishAddSelection}
      >
        <View style={styles.overlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            accessibilityRole="button"
            accessibilityLabel={t("common.close")}
            onPress={() => setIsAddMenuVisible(false)}
          />
          <View
            accessibilityViewIsModal
            style={[
              styles.sheet,
              { paddingBottom: Math.max(insets.bottom + 16, 32) },
            ]}
          >
            <Text accessibilityRole="header" style={styles.sheetTitle}>
              {t("family.addMember")}
            </Text>
            {canAddParent && (
              <TouchableOpacity
                haptic={false}
                style={styles.choice}
                accessibilityRole="button"
                onPress={() => selectMember("PARENT")}
              >
                <Ionicons
                  name="person-outline"
                  size={22}
                  color={Colors.parent.secondary}
                />
                <Text style={styles.userName}>
                  {t("family.addMemberParent")}
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              haptic={false}
              style={styles.choice}
              accessibilityRole="button"
              onPress={() => selectMember("KID")}
            >
              <Ionicons
                name="happy-outline"
                size={22}
                color={Colors.parent.secondary}
              />
              <Text style={styles.userName}>{t("family.addMemberKid")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      <CreateKidProfileModal
        visible={isCreateModalVisible}
        onClose={() => setIsCreateModalVisible(false)}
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
    paddingBottom: 12,
    backgroundColor: "transparent",
  },
  headerBtn: {
    flexDirection: "row",
    alignItems: "center",
    minWidth: 80,
  },
  headerBtnRight: {
    minWidth: 80,
    minHeight: 44,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  backText: {
    color: Colors.parent.secondary,
    fontSize: 17,
    marginLeft: 2,
    fontFamily: "Roboto_400Regular",
  },
  addText: {
    color: Colors.parent.secondary,
    fontSize: 17,
    fontWeight: "bold",
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#000",
    fontFamily: "Roboto_700Bold",
  },
  content: {
    padding: 16,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 13,
    color: "#8E8E93",
    marginLeft: 16,
    marginBottom: 8,
    fontFamily: "Roboto_400Regular",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 24,
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    minHeight: 76,
  },
  avatarPlaceholder: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#f2f2f7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#e5e5ea",
    overflow: "hidden",
  },
  userInfo: {
    flex: 1,
    justifyContent: "center",
  },
  kidInfo: {
    flex: 1,
    justifyContent: "center",
  },
  kidInfoRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  pendingBadge: {
    backgroundColor: "#FF7A00",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  pendingBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "bold",
  },
  userName: {
    fontSize: 17,
    color: "#000",
    marginBottom: 2,
    fontWeight: "bold",
  },
  userRole: {
    fontSize: 15,
    color: "#8E8E93",
    fontFamily: "Roboto_400Regular",
  },
  ownerBadge: {
    alignSelf: "flex-start",
    backgroundColor: "#FFF3D6",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  ownerBadgeText: {
    color: "#854D0E",
    fontSize: 13,
    fontWeight: "600",
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#c7c7cc",
    marginLeft: 76,
  },
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  sheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 8,
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000",
    marginBottom: 4,
  },
  choice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 52,
    paddingHorizontal: 12,
    backgroundColor: "#F2F2F7",
    borderRadius: 12,
  },
});
