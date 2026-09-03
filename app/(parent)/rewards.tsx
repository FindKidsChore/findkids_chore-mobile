import { HapticTouchableOpacity as TouchableOpacity } from "../../src/components/ui/HapticTouchableOpacity";
import React, { useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Dimensions,
  FlatList,
  ActivityIndicator,
} from "react-native";
import { ParentScreen } from "../../src/components/layout/ParentScreen";
import { Typography } from "../../src/constants/Typography";
import { Colors } from "../../src/constants/Colors";
import { ProfileHeader } from "../../src/components/profile/ProfileHeader";
import { ProfileSwitcherModal } from "../../src/components/profile/ProfileSwitcherModal";
import { CreateRewardModal } from "../../src/components/rewards/CreateRewardModal";
import { AddRewardModal } from "../../src/components/rewards/AddRewardModal";
import { RewardCard } from "../../src/components/rewards/RewardCard";
import { useFamilyControllerGetFamilyDetails } from "../../src/api/family-management/family-management";
import { useShopControllerGetShopItems } from "../../src/api/shop-inventory/shop-inventory";
import { APP_ROLES } from "../../src/store/useAuthStore";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFamilyStore } from "../../src/store/useFamilyStore";
import { useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import LottieView from "lottie-react-native";

const { width } = Dimensions.get("window");

export default function RewardsScreen() {
  const insets = useSafeAreaInsets();
  const { data: family, refetch: refetchFamily } =
    useFamilyControllerGetFamilyDetails();
  const [isProfileModalVisible, setIsProfileModalVisible] = useState(false);
  const [isRewardModalVisible, setIsRewardModalVisible] = useState(false);
  const [isAddRewardModalVisible, setIsAddRewardModalVisible] = useState(false);
  const [rewardInitialValues, setRewardInitialValues] = useState<{
    name?: string;
    iconUrl?: string | null;
    points?: number;
  }>({});
  const lottieRef = useRef<LottieView>(null);

  const { selectedKidId, setSelectedKidId } = useFamilyStore();

  const allMembers = (family as any)?.users || (family as any)?.members || [];
  const kids = allMembers.filter((m: any) => m.role === APP_ROLES.KID);

  React.useEffect(() => {
    if (kids.length > 0 && !selectedKidId) {
      setSelectedKidId(kids[0].id);
    }
  }, [kids]);

  const currentKid = kids.find((m: any) => m.id === selectedKidId) || kids[0];

  const {
    data: items = [],
    isLoading: isItemsLoading,
    refetch: refetchItems,
  } = useShopControllerGetShopItems(
    { kidId: currentKid?.id || "" },
    {
      query: {
        enabled: !!currentKid?.id,
      },
    },
  );

  useFocusEffect(
    useCallback(() => {
      refetchFamily();
      if (currentKid?.id) {
        refetchItems();
      }
      // Khi màn hình được focus (mở tab này), tự động play lottie 1 lần
      if (lottieRef.current) {
        lottieRef.current.reset();
        lottieRef.current.play();
      }
    }, [refetchFamily, refetchItems, currentKid?.id]),
  );

  const mockChildren = [
    { id: "1", name: "Bé Bo", points: 0, tasksCount: 2, avatarEmoji: "👦🏻" },
  ];

  const handlePress = () => {
    // Reset về frame 0 và chạy lại 1 lần
    lottieRef.current?.reset();
    lottieRef.current?.play();
  };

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

      {isItemsLoading ? (
        <View style={{ flex: 1, justifyContent: "center" }}>
          <ActivityIndicator size="large" color={Colors.light.primary} />
        </View>
      ) : items.length === 0 ? (
        <View style={styles.emptyStateContainer}>
          <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
            <LottieView
              ref={lottieRef}
              source={require("../../assets/lottie/star-currency.json")}
              autoPlay={true}
              loop={false}
              style={{ width: 180, height: 180, transform: [{ scale: 1.5 }] }}
            />
          </TouchableOpacity>
          <Text style={styles.emptyText}>
            Động Viên Con Bạn Bằng Những Phần Thưởng Hấp Dẫn!
          </Text>
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <RewardCard
              id={item.id}
              name={item.name}
              iconUrl={item.imageUrl}
              price={item.priceStars}
              showRedeemButton={false}
            />
          )}
        />
      )}

      {/* Sticky Bottom Button */}
      <View
        style={[
          styles.bottomSticky,
          { paddingBottom: Math.max(insets.bottom, 16) },
        ]}
      >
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
          setRewardInitialValues({
            name: reward.name,
            iconUrl: reward.iconUrl,
            points: reward.defaultPoints,
          });
          setTimeout(() => {
            setIsAddRewardModalVisible(true);
          }, 400); // Wait for the first modal to close
        }}
        onAddCustomReward={() => {
          setRewardInitialValues({});
          setTimeout(() => {
            setIsAddRewardModalVisible(true);
          }, 400); // Wait for the first modal to close
        }}
      />

      <AddRewardModal
        visible={isAddRewardModalVisible}
        onClose={() => setIsAddRewardModalVisible(false)}
        onBack={() => {
          setIsAddRewardModalVisible(false);
          setTimeout(() => {
            setIsRewardModalVisible(true);
          }, 400); // Wait for AddRewardModal to close smoothly before opening CreateRewardModal
        }}
        initialName={rewardInitialValues.name}
        initialIconUrl={rewardInitialValues.iconUrl}
        initialPoints={rewardInitialValues.points}
        initialKidId={currentKid?.id}
        kids={kids}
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
  bottomSticky: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 16,
    backgroundColor: "transparent",
  },
  listContent: {
    paddingBottom: 100, // Make room for sticky bottom button
    paddingTop: 16,
  },
});
