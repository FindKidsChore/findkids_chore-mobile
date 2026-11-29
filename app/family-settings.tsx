import { HapticTouchableOpacity as TouchableOpacity } from "../src/components/ui/HapticTouchableOpacity";
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  Platform,
  RefreshControl,
} from "react-native";
import { useRouter, Stack } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CreateKidProfileModal } from "../src/components/profile/CreateKidProfileModal";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../src/constants/Colors";
import { useAuthStore } from "../src/store/useAuthStore";

import { useFamilyControllerGetFamilyDetails } from "../src/api/family-management/family-management";
import { MockAvatars } from "../src/constants/MockAvatars";

export default function FamilySettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const {
    name: authName,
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

  const displayAdults =
    adults.length > 0
      ? adults
      : [
          {
            id: "me",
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
          style={styles.headerBtn}
          onPress={() => router.back()}
        >
          <Ionicons
            name="chevron-back"
            size={24}
            color={Colors.parent.secondary}
          />
          <Text style={styles.backText}>Quay lại</Text>
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Gia đình</Text>

        <TouchableOpacity
          style={styles.headerBtnRight}
          onPress={() => setIsCreateModalVisible(true)}
        >
          <Text style={styles.addText}>Thêm</Text>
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
        <Text style={styles.sectionTitle}>NGƯỜI LỚN</Text>
        <View style={styles.card}>
          {displayAdults.map((adult: any, index: number) => (
            <React.Fragment key={adult.id}>
              <TouchableOpacity style={styles.userRow} activeOpacity={0.7}>
                {adult.avatarUrl ? (
                  <Image
                    source={{ uri: adult.avatarUrl }}
                    style={styles.avatarImage}
                  />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Ionicons name="person" size={24} color="#d1d1d6" />
                  </View>
                )}
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>
                    {adult.displayName ?? adult.name}
                  </Text>
                  <Text style={styles.userRole}>
                    {(adult.isOwner ?? index === 0)
                      ? "Chủ sở hữu"
                      : "Thành viên"}
                  </Text>
                </View>
              </TouchableOpacity>
              {index < displayAdults.length - 1 && (
                <View style={styles.divider} />
              )}
            </React.Fragment>
          ))}
        </View>

        {/* Em Bé Section */}
        <Text style={styles.sectionTitle}>EM BÉ</Text>
        <View style={styles.card}>
          {kids.length > 0 ? (
            kids.map((kid: any, index: number) => {
              const defaultAvatar = MockAvatars[index % MockAvatars.length].url;
              const avatar =
                kid.avatarUrl && kid.avatarUrl.startsWith("http")
                  ? kid.avatarUrl
                  : defaultAvatar;
              return (
                <React.Fragment key={kid.id}>
                  <TouchableOpacity
                    style={styles.userRow}
                    activeOpacity={0.7}
                    onPress={() =>
                      router.push({
                        pathname: "/kid-profile",
                        params: {
                          kidId: kid.id,
                          name: kid.name,
                          avatarUrl: avatar,
                          status: kid.status || "PENDING",
                        },
                      })
                    }
                  >
                    <View style={styles.kidAvatarContainer}>
                      <Image
                        source={{ uri: avatar }}
                        style={styles.kidAvatarImage}
                      />
                    </View>
                    <View style={styles.kidInfoRow}>
                      <Text style={styles.userName}>{kid.name}</Text>
                      {kid.status === "PENDING" && (
                        <View style={styles.pendingBadge}>
                          <Text style={styles.pendingBadgeText}>ĐANG CHỜ</Text>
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
                Chưa có hồ sơ bé nào
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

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
  },
  avatarImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
    marginRight: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "#c7c7cc",
  },
  kidAvatarContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#e5e5ea",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: "#fff",
  },
  kidAvatarImage: {
    width: 52,
    height: 52,
    borderRadius: 26,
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
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: "#c7c7cc",
    marginLeft: 76,
  },
});
