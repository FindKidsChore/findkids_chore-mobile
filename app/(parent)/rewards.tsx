import { useTranslation } from "../../src/i18n/useTranslation";
import { HapticTouchableOpacity as TouchableOpacity } from "../../src/components/ui/HapticTouchableOpacity";
import React, { useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent,
  LayoutAnimation,
  Platform,
  UIManager,
} from "react-native";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}
import { ParentScreen } from "../../src/components/layout/ParentScreen";
import { Typography } from "../../src/constants/Typography";
import { Colors } from "../../src/constants/Colors";
import { ProfileHeader } from "../../src/components/profile/ProfileHeader";
import { ProfileSwitcherModal } from "../../src/components/profile/ProfileSwitcherModal";
import { CreateRewardModal } from "../../src/components/rewards/CreateRewardModal";
import { AddRewardModal } from "../../src/components/rewards/AddRewardModal";
import { RewardSuccessModal } from "../../src/components/rewards/RewardSuccessModal";
import { RewardErrorModal } from "../../src/components/rewards/RewardErrorModal";
import { ConfirmBottomSheet } from "../../src/components/ui/ConfirmBottomSheet";
import { RewardCard } from "../../src/components/rewards/RewardCard";
import { useFamilyControllerGetFamilyDetails } from "../../src/api/family-management/family-management";
import {
  useShopControllerGetShopItems,
  useShopControllerBuyItem,
  useShopControllerGetInventory,
  useShopControllerDeliverReward,
} from "../../src/api/shop-inventory/shop-inventory";
import { APP_ROLES } from "../../src/store/useAuthStore";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useFamilyStore } from "../../src/store/useFamilyStore";
import { useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import LottieView from "lottie-react-native";
import {
  ChoreFilterTabs,
  TabOption,
} from "../../src/components/chores/ChoreFilterTabs";
import { isRewardLimitReached } from "../../src/utils/rewardLimits";
import { Ionicons } from "@expo/vector-icons";
import { useSocket } from "../../src/hooks/useSocket";

const { width } = Dimensions.get("window");

export default function RewardsScreen() {
  const { t } = useTranslation();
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
    kidId?: string | null;
    renewalType?: string;
    customRenewalDays?: number;
  }>({});
  const lottieRef = useRef<LottieView>(null);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [successRewardData, setSuccessRewardData] = useState<{
    name: string;
    points: number;
    iconUrl?: string | null;
  }>({ name: "", points: 0 });
  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [rewardToConfirm, setRewardToConfirm] = useState<{
    id: string;
    name: string;
    price: number;
    iconUrl: string | null;
    kidId: string;
  } | null>(null);
  const purchaseInFlightRef = useRef(false);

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
    data: rawItems = [],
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

  const {
    data: inventory = [],
    isLoading: isInventoryLoading,
    refetch: refetchInventory,
  } = useShopControllerGetInventory(
    { kidId: currentKid?.id || "" },
    {
      query: {
        enabled: !!currentKid?.id,
      },
    },
  );

  const pendingRewards = inventory.filter((inv: any) => {
    const isRealReward =
      inv.item?.type === "REAL_REWARD" || inv.item?.itemType === "REAL_REWARD";
    const isPending =
      inv.rewardStatus === "PENDING" || inv.deliveryStatus === "PENDING";
    return isRealReward && isPending;
  });

  const [activeTab, setActiveTab] = useState("store");
  const tabs: TabOption[] = [
    { key: "store", title: t("rewards.store") },
    {
      key: "pending",
      title: t("rewards.awaitingDelivery"),
      count: pendingRewards.length,
      showBadge: true,
    },
  ];

  const items = rawItems.filter((item) => {
    if (!item.familyId) return false;

    // Hide one-time rewards (NONE) if they are already bought
    if (item.renewalType === "NONE" && isRewardLimitReached(item, inventory)) {
      return false;
    }

    return true;
  });

  useFocusEffect(
    useCallback(() => {
      refetchFamily();
      if (currentKid?.id) {
        refetchItems();
        refetchInventory();
      }
      // Khi màn hình được focus (mở tab này), tự động play lottie 1 lần
      if (lottieRef.current) {
        lottieRef.current.reset();
        lottieRef.current.play();
      }
    }, [refetchFamily, refetchItems, refetchInventory, currentKid?.id]),
  );

  const { socket } = useSocket();

  React.useEffect(() => {
    if (!socket || !currentKid?.id) return;

    const handleRewardUpdate = () => {
      refetchItems();
      refetchInventory();
    };

    socket.on("reward_created", handleRewardUpdate);
    socket.on("reward_updated", handleRewardUpdate);
    socket.on("reward_deleted", handleRewardUpdate);
    socket.on("reward_redeemed", handleRewardUpdate);
    socket.on("reward_delivered", handleRewardUpdate);

    return () => {
      socket.off("reward_created", handleRewardUpdate);
      socket.off("reward_updated", handleRewardUpdate);
      socket.off("reward_deleted", handleRewardUpdate);
      socket.off("reward_redeemed", handleRewardUpdate);
      socket.off("reward_delivered", handleRewardUpdate);
    };
  }, [socket, currentKid?.id, refetchItems, refetchInventory]);

  const mockChildren = [
    { id: "1", name: "Bé Bo", points: 0, tasksCount: 2, avatarEmoji: "👦🏻" },
  ];

  const handlePress = () => {
    // Reset về frame 0 và chạy lại 1 lần
    lottieRef.current?.reset();
    lottieRef.current?.play();
  };

  const [editingRewardId, setEditingRewardId] = useState<string | undefined>(
    undefined,
  );

  const handleAddReward = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setEditingRewardId(undefined);
    setIsRewardModalVisible(true);
  };

  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      refetchFamily(),
      currentKid?.id ? refetchItems() : Promise.resolve(),
      currentKid?.id ? refetchInventory() : Promise.resolve(),
    ]);
    setRefreshing(false);
  }, [refetchFamily, refetchItems, refetchInventory, currentKid?.id]);

  const { mutate: buyItem, isPending: isBuying } = useShopControllerBuyItem();
  const [purchasingId, setPurchasingId] = useState<string | null>(null);

  const handleBuy = (
    itemId: string,
    itemName: string,
    price: number,
    iconUrl: string | null = null,
  ) => {
    if (!currentKid?.id || purchaseInFlightRef.current) return;
    setRewardToConfirm({
      id: itemId,
      name: itemName,
      price,
      iconUrl,
      kidId: currentKid.id,
    });
  };

  const confirmBuy = () => {
    if (!rewardToConfirm || purchaseInFlightRef.current) return;
    purchaseInFlightRef.current = true;
    const reward = rewardToConfirm;
    setRewardToConfirm(null);
    setPurchasingId(reward.id);
    buyItem(
      { itemId: reward.id, params: { kidId: reward.kidId } },
      {
        onSuccess: () => {
          purchaseInFlightRef.current = false;
          setPurchasingId(null);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          setSuccessRewardData({
            name: reward.name,
            points: reward.price,
            iconUrl: reward.iconUrl,
          });
          setSuccessModalVisible(true);
          refetchFamily();
          refetchItems();
          refetchInventory();
        },
        onError: (error: any) => {
          purchaseInFlightRef.current = false;
          setPurchasingId(null);
          setErrorMessage(
            error?.response?.data?.message ===
              "BAD_REQUEST_REWARD_LIMIT_REACHED"
              ? "Bé đã đổi phần thưởng này rồi, hãy chờ đến đợt tiếp theo nhé!"
              : t("rewards.redeemErrorChild"),
          );
          setErrorModalVisible(true);
        },
      },
    );
  };

  const { mutate: deliverReward, isPending: isDelivering } =
    useShopControllerDeliverReward();
  const [deliveringId, setDeliveringId] = useState<string | null>(null);

  const handleDeliver = (inventoryId: string) => {
    Alert.alert(t("common.confirm"), t("rewards.confirmDelivery"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("common.ok"),
        onPress: () => {
          setDeliveringId(inventoryId);
          deliverReward(
            { id: inventoryId },
            {
              onSuccess: () => {
                setDeliveringId(null);
                Alert.alert(t("common.success"), t("rewards.delivered"));
                refetchInventory();
              },
              onError: () => {
                setDeliveringId(null);
                Alert.alert(t("common.error"), t("rewards.updateError"));
              },
            },
          );
        },
      },
    ]);
  };

  const [isExpanded, setIsExpanded] = useState(false);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const paddingToBottom = 20;
    const isScrollable = contentSize.height > layoutMeasurement.height;
    const isBottom =
      layoutMeasurement.height + contentOffset.y >=
      contentSize.height - paddingToBottom;

    const newIsExpanded = isScrollable && isBottom;

    if (newIsExpanded !== isExpanded) {
      LayoutAnimation.configureNext({
        duration: 450,
        update: {
          type: LayoutAnimation.Types.spring,
          springDamping: 0.8,
        },
      });
      setIsExpanded(newIsExpanded);
    }
  };

  return (
    <ParentScreen noScroll>
      <View className="-mx-4 bg-white border-b border-[#E2E8F0] pb-4">
        <ProfileHeader
          kidId={currentKid?.id}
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
        <Text style={[styles.screenTitle, { paddingHorizontal: 16 }]}>
          {t("rewards.title")}
        </Text>
        <ChoreFilterTabs
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </View>

      <View className="flex-1 -mx-4 px-4 pt-4 bg-[#F1F5F9]">
        {activeTab === "store" ? (
          isItemsLoading ? (
            <View style={{ flex: 1, justifyContent: "center" }}>
              <ActivityIndicator size="large" color={Colors.light.primary} />
            </View>
          ) : items.length === 0 ? (
            <ScrollView
              contentContainerStyle={styles.emptyStateContainer}
              onScroll={handleScroll}
              scrollEventThrottle={16}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={[Colors.parent.primary]}
                  tintColor={Colors.parent.primary}
                />
              }
            >
              <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
                <LottieView
                  ref={lottieRef}
                  source={require("../../assets/lottie/star-currency.json")}
                  autoPlay={true}
                  loop={false}
                  style={{
                    width: 180,
                    height: 180,
                    transform: [{ scale: 1.5 }],
                  }}
                />
              </TouchableOpacity>
              <Text style={styles.emptyText}>{t("rewards.subtitle")}</Text>
            </ScrollView>
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
              onScroll={handleScroll}
              scrollEventThrottle={16}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={[Colors.parent.primary]}
                  tintColor={Colors.parent.primary}
                />
              }
            >
              {(() => {
                const anytimeItems: any[] = [];
                const dailyItems: any[] = [];
                const weeklyItems: any[] = [];
                const customItems: any[] = [];
                const noneItems: any[] = [];

                items.forEach((item: any) => {
                  if (!item.renewalType || item.renewalType === "ANYTIME") {
                    anytimeItems.push(item);
                  } else if (item.renewalType === "DAILY") {
                    dailyItems.push(item);
                  } else if (item.renewalType === "WEEKLY") {
                    weeklyItems.push(item);
                  } else if (item.renewalType === "CUSTOM") {
                    customItems.push(item);
                  } else if (item.renewalType === "NONE") {
                    noneItems.push(item);
                  }
                });

                const renderSection = (
                  title: string,
                  icon: any,
                  data: any[],
                ) => {
                  if (data.length === 0) return null;
                  return (
                    <View style={styles.sectionContainer} key={title}>
                      <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>{title}</Text>
                        <Ionicons
                          name={icon as any}
                          size={14}
                          color="#94A3B8"
                        />
                      </View>
                      {data.map((item) => {
                        const limitReached = isRewardLimitReached(
                          item,
                          inventory,
                        );
                        return (
                          <RewardCard
                            key={item.id}
                            id={item.id}
                            name={item.name}
                            iconUrl={item.imageUrl}
                            price={item.priceStars}
                            showRedeemButton={true}
                            isRedeeming={isBuying && purchasingId === item.id}
                            disabled={limitReached}
                            buttonText={
                              limitReached
                                ? item.renewalType === "NONE"
                                  ? t("rewards.redeemed")
                                  : t("rewards.cooldown")
                                : t("rewards.redeem")
                            }
                            isVoiceOverEnabled={
                              !!(currentKid as any)?.isVoiceOver
                            }
                            onRedeem={() =>
                              handleBuy(
                                item.id,
                                item.name,
                                item.priceStars,
                                item.imageUrl,
                              )
                            }
                            onPress={() => {
                              setEditingRewardId(item.id);
                              setRewardInitialValues({
                                name: item.name,
                                iconUrl: item.imageUrl,
                                points: item.priceStars,
                                renewalType: item.renewalType,
                                customRenewalDays: item.customRenewalDays,
                              });
                              setIsAddRewardModalVisible(true);
                            }}
                          />
                        );
                      })}
                    </View>
                  );
                };

                return (
                  <>
                    {renderSection(
                      t("chores.anytimeLabel"),
                      "time-outline",
                      anytimeItems,
                    )}
                    {renderSection(
                      t("chores.everyDay"),
                      "calendar-outline",
                      dailyItems,
                    )}
                    {renderSection(
                      t("chores.everyWeek"),
                      "calendar-outline",
                      weeklyItems,
                    )}
                    {renderSection(
                      t("rewards.recurring"),
                      "repeat-outline",
                      customItems,
                    )}
                    {renderSection(
                      t("rewards.once"),
                      "gift-outline",
                      noneItems,
                    )}
                  </>
                );
              })()}
            </ScrollView>
          )
        ) : isInventoryLoading ? (
          <View style={{ flex: 1, justifyContent: "center" }}>
            <ActivityIndicator size="large" color={Colors.light.primary} />
          </View>
        ) : pendingRewards.length === 0 ? (
          <ScrollView
            contentContainerStyle={styles.emptyStateContainer}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[Colors.parent.primary]}
                tintColor={Colors.parent.primary}
              />
            }
          >
            <View style={{ alignItems: "center" }}>
              <LottieView
                source={require("../../assets/lottie/empty_state.json")}
                autoPlay
                loop
                style={{ width: 240, height: 240 }}
              />
              <Text style={styles.emptyText}>{t("rewards.pendingEmpty")}</Text>
            </View>
          </ScrollView>
        ) : (
          <FlatList
            data={pendingRewards}
            keyExtractor={(item: any) => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            onScroll={handleScroll}
            scrollEventThrottle={16}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[Colors.parent.primary]}
                tintColor={Colors.parent.primary}
              />
            }
            renderItem={({ item }: { item: any }) => (
              <RewardCard
                id={item.id}
                name={item.item?.name}
                iconUrl={item.item?.imageUrl}
                price={item.item?.priceStars}
                showRedeemButton={true}
                buttonText={t("rewards.deliver")}
                isRedeeming={isDelivering && deliveringId === item.id}
                isVoiceOverEnabled={!!(currentKid as any)?.isVoiceOver}
                onRedeem={() => handleDeliver(item.id)}
              />
            )}
          />
        )}
      </View>

      {/* Sticky Bottom Button - Only show on 'store' tab */}
      {activeTab === "store" && (
        <View
          style={[
            styles.bottomSticky,
            { paddingBottom: Math.max(insets.bottom, 16) },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.addButton,
              {
                width: isExpanded ? "100%" : "auto",
              },
            ]}
            onPress={handleAddReward}
          >
            <Text style={styles.addButtonText}>{t("rewards.add")}</Text>
          </TouchableOpacity>
        </View>
      )}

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
        onSelectReward={(template) => {
          setRewardInitialValues({
            name: template.name,
            iconUrl: template.iconUrl,
            points: template.defaultPoints,
            renewalType: "NONE",
            customRenewalDays: 1,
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
        editId={editingRewardId}
        onClose={() => {
          setIsAddRewardModalVisible(false);
          setEditingRewardId(undefined);
        }}
        onBack={() => {
          setIsAddRewardModalVisible(false);
          if (!editingRewardId) {
            setTimeout(() => {
              setIsRewardModalVisible(true);
            }, 400); // Wait for AddRewardModal to close smoothly before opening CreateRewardModal
          } else {
            setEditingRewardId(undefined);
          }
        }}
        initialName={rewardInitialValues.name}
        initialIconUrl={rewardInitialValues.iconUrl}
        initialPoints={rewardInitialValues.points}
        initialKidId={currentKid?.id}
        initialRenewalType={rewardInitialValues.renewalType}
        initialCustomRenewalDays={rewardInitialValues.customRenewalDays}
        kids={kids}
      />

      <RewardSuccessModal
        visible={successModalVisible}
        onClose={() => setSuccessModalVisible(false)}
        name={successRewardData.name}
        points={successRewardData.points}
        iconUrl={successRewardData.iconUrl}
      />

      <ConfirmBottomSheet
        visible={rewardToConfirm !== null}
        title={t("rewards.confirmRedeem")}
        message={
          rewardToConfirm
            ? t("rewards.redeemForChild", {
                stars: rewardToConfirm.price,
                name: rewardToConfirm.name,
              })
            : ""
        }
        onCancel={() => setRewardToConfirm(null)}
        onConfirm={confirmBuy}
      />

      <RewardErrorModal
        visible={errorModalVisible}
        onClose={() => setErrorModalVisible(false)}
        message={errorMessage}
      />
    </ParentScreen>
  );
}

const styles = StyleSheet.create({
  screenTitle: {
    ...Typography.h1,
    color: Colors.parent.text,
    fontSize: 26,
    marginTop: 0,
  },
  emptyStateContainer: {
    flexGrow: 1,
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
    alignItems: "center",
  },
  listContent: {
    paddingBottom: 100, // Make room for sticky bottom button
    paddingTop: 16,
  },
  sectionContainer: {
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
    paddingLeft: 4,
  },
  sectionTitle: {
    ...Typography.bodySmall,
    color: "#64748B", // Slate 500
    textTransform: "uppercase",
    fontWeight: "600",
  },
});
