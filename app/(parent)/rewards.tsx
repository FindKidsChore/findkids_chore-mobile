import { HapticTouchableOpacity as TouchableOpacity } from "../../src/components/ui/HapticTouchableOpacity";
import React, { useState } from "react";
import { View, Text, StyleSheet, Image, Dimensions } from "react-native";
import { ParentScreen } from "../../src/components/layout/ParentScreen";
import { Typography } from "../../src/constants/Typography";
import { Colors } from "../../src/constants/Colors";
import { ProfileHeader } from "../../src/components/profile/ProfileHeader";
import { ProfileSwitcherModal } from "../../src/components/profile/ProfileSwitcherModal";
import { CreateRewardModal } from "../../src/components/rewards/CreateRewardModal";
import { useFamilyControllerGetFamilyDetails } from "../../src/api/family-management/family-management";
import { APP_ROLES } from "../../src/store/useAuthStore";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFamilyStore } from "../../src/store/useFamilyStore";
import { useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";

const { width } = Dimensions.get("window");

export default function RewardsScreen() {
  const insets = useSafeAreaInsets();
  const { data: family, refetch: refetchFamily } =
    useFamilyControllerGetFamilyDetails();
  const [isProfileModalVisible, setIsProfileModalVisible] = useState(false);
  const [isRewardModalVisible, setIsRewardModalVisible] = useState(false);

  const { selectedKidId, setSelectedKidId } = useFamilyStore();

  useFocusEffect(
    React.useCallback(() => {
      refetchFamily();
    }, [refetchFamily]),
  );

  const allMembers = (family as any)?.users || (family as any)?.members || [];
  const kids = allMembers.filter((m: any) => m.role === APP_ROLES.KID);

  React.useEffect(() => {
    if (kids.length > 0 && !selectedKidId) {
      setSelectedKidId(kids[0].id);
    }
  }, [kids]);

  const currentKid = kids.find((m: any) => m.id === selectedKidId) || kids[0];

  const mockChildren = [
    { id: "1", name: "Bé Bo", points: 0, tasksCount: 2, avatarEmoji: "👦🏻" },
  ];

  const handleAddReward = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsRewardModalVisible(true);
  };

  return (
    <ParentScreen noScroll>
      <View className="-mx-4 bg-[#F8FAFC]">
        <ProfileHeader
          name={currentKid?.name || "Bé Bo"}
          points={
            currentKid?.starBalance ||
            currentKid?.points ||
            (currentKid as any)?.stars ||
            0
          }
          imageUrl={currentKid?.avatarUrl}
          onPressProfile={() => setIsProfileModalVisible(true)}
          theme={{ pillBg: "#FFF", textColor: "#000", iconColor: "#000" }}
        />
      </View>
      <Text style={styles.screenTitle}>Phần thưởng</Text>

      <View style={styles.emptyStateContainer}>
        <Image
          source={{
            uri: "https://img.icons8.com/color/256/000000/star--v1.png",
          }}
          style={styles.emptyImage}
        />
        <Text style={styles.emptyText}>
          Động Viên Con Bạn Bằng Những Phần Thưởng Hấp Dẫn!
        </Text>

        <TouchableOpacity style={styles.addButton} onPress={handleAddReward}>
          <Text style={styles.addButtonText}>Thêm phần thưởng</Text>
        </TouchableOpacity>
      </View>

      <ProfileSwitcherModal
        visible={isProfileModalVisible}
        onClose={() => setIsProfileModalVisible(false)}
        childrenList={
          kids.length > 0
            ? kids.map((k: any) => ({
                id: k.id,
                name: k.name || "",
                points: k.stars || 0,
                tasksCount: 0,
                imageUrl: k.avatarUrl,
              }))
            : mockChildren
        }
        selectedChildId={currentKid?.id}
        onSelectChild={(id) => {
          setSelectedKidId(id);
          setIsProfileModalVisible(false);
        }}
        onAddChild={() => {
          setIsProfileModalVisible(false);
        }}
      />

      <CreateRewardModal
        visible={isRewardModalVisible}
        onClose={() => setIsRewardModalVisible(false)}
        onSelectReward={(reward) => {
          console.log("Selected reward:", reward);
        }}
      />
    </ParentScreen>
  );
}

const styles = StyleSheet.create({
  screenTitle: {
    ...Typography.h1,
    fontSize: 28,
    fontWeight: "900",
    marginTop: 20,
    color: "#000000",
  },
  emptyStateContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -80, // pull up to center visually
  },
  emptyImage: {
    width: width * 0.45,
    height: width * 0.45,
    marginBottom: 24,
    resizeMode: "contain",
  },
  emptyText: {
    ...Typography.bodyLarge,
    // fontFamily: 'Roboto_500Medium',
    fontWeight: "bold",
    color: "#0F172A",
    textAlign: "center",
    marginBottom: 40,
    lineHeight: 28,
  },
  addButton: {
    backgroundColor: "#8CC63F",
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
    width: "100%",
    alignItems: "center",
    shadowColor: "#8CC63F",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  addButtonText: {
    ...Typography.bodyLarge,
    // fontFamily: 'Roboto_700Bold',
    fontWeight: "bold",
    color: "#FFFFFF",
  },
});
