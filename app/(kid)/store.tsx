import { useTranslation } from "../../src/i18n/useTranslation";
import React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getAuthControllerGetMeQueryKey } from "../../src/api/authentication/authentication";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
} from "react-native";
import { Typography } from "../../src/constants/Typography";
import { Colors } from "../../src/constants/Colors";
import { RewardCard } from "../../src/components/rewards/RewardCard";
import { Ionicons } from "@expo/vector-icons";
import {
  getShopControllerGetInventoryQueryKey,
  getShopControllerGetShopItemsQueryKey,
  useShopControllerGetShopItems,
  useShopControllerBuyItem,
  useShopControllerGetInventory,
} from "../../src/api/shop-inventory/shop-inventory";
import { AddRewardModal } from "../../src/components/rewards/AddRewardModal";
import { KidRewardDetailModal } from "../../src/components/rewards/KidRewardDetailModal";
import { RewardSuccessModal } from "../../src/components/rewards/RewardSuccessModal";
import { RewardErrorModal } from "../../src/components/rewards/RewardErrorModal";
import { ConfirmBottomSheet } from "../../src/components/ui/ConfirmBottomSheet";
import { useAuthStore } from "../../src/store/useAuthStore";
import { KidProfileHeader } from "../../src/components/profile/KidProfileHeader";
import { useAuthControllerGetMe } from "../../src/api/authentication/authentication";
import { useFocusEffect } from "expo-router";
import { isRewardLimitReached } from "../../src/utils/rewardLimits";
import { useSocket } from "../../src/hooks/useSocket";
import { useKidPetBlock } from "../../src/components/pet-streak/KidPetContext";

export default function StoreScreen() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const {
    token,
    userId,
    name: authName,
    avatarUrl: authAvatarUrl,
  } = useAuthStore();
  const { data: meProfile, refetch: refetchMe } = useAuthControllerGetMe();
  const [refreshing, setRefreshing] = React.useState(false);
  const [isDetailModalVisible, setIsDetailModalVisible] = React.useState(false);
  const [rewardInitialValues, setRewardInitialValues] = React.useState<{
    name?: string;
    iconUrl?: string | null;
    points?: number;
    renewalType?: string;
    customRenewalDays?: number;
  }>({});
  const [successModalVisible, setSuccessModalVisible] = React.useState(false);
  const [successRewardData, setSuccessRewardData] = React.useState<{
    name: string;
    points: number;
    iconUrl?: string | null;
  }>({ name: "", points: 0 });
  const [errorModalVisible, setErrorModalVisible] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState("");
  const [rewardToConfirm, setRewardToConfirm] = React.useState<{
    id: string;
    name: string;
    price: number;
    iconUrl: string | null;
  } | null>(null);
  const purchaseInFlightRef = React.useRef(false);
  useKidPetBlock(
    isDetailModalVisible ||
      successModalVisible ||
      errorModalVisible ||
      rewardToConfirm !== null,
  );

  const {
    data: rawItems = [],
    isLoading,
    refetch,
  } = useShopControllerGetShopItems(
    { kidId: userId || "" },
    {
      query: {
        enabled: !!token && !!userId,
      },
    },
  );

  const { data: inventory = [], refetch: refetchInventory } =
    useShopControllerGetInventory(
      { kidId: userId || "" },
      {
        query: {
          enabled: !!token && !!userId,
        },
      },
    );

  const { socket } = useSocket();

  React.useEffect(() => {
    if (!socket) return;

    const handleRewardUpdate = () => {
      refetch();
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
  }, [socket, refetch, refetchInventory]);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    Promise.all([refetchMe(), refetch(), refetchInventory()]).finally(() =>
      setRefreshing(false),
    );
  }, [refetchMe, refetch, refetchInventory]);

  useFocusEffect(
    React.useCallback(() => {
      if (!userId) return;
      const params = { kidId: userId };
      for (const key of [
        getAuthControllerGetMeQueryKey(),
        getShopControllerGetShopItemsQueryKey(params),
        getShopControllerGetInventoryQueryKey(params),
      ]) {
        const state = queryClient.getQueryState(key);
        if (
          state &&
          state.fetchStatus === "idle" &&
          Date.now() - state.dataUpdatedAt > 15000
        )
          void queryClient.invalidateQueries({ queryKey: key, exact: true });
      }
    }, [userId, queryClient]),
  );

  const items = rawItems.filter((item) => {
    if (!item.familyId) return false;

    // Hide one-time rewards (NONE) if they are already bought
    if (item.renewalType === "NONE" && isRewardLimitReached(item, inventory)) {
      return false;
    }

    return true;
  });

  const { mutate: buyItem, isPending: isBuying } = useShopControllerBuyItem();
  const [purchasingId, setPurchasingId] = React.useState<string | null>(null);

  const handleBuy = (
    itemId: string,
    itemName: string,
    price: number,
    iconUrl: string | null = null,
  ) => {
    if (purchaseInFlightRef.current) return;
    setRewardToConfirm({ id: itemId, name: itemName, price, iconUrl });
  };

  const confirmBuy = () => {
    if (!rewardToConfirm || purchaseInFlightRef.current) return;
    purchaseInFlightRef.current = true;
    const reward = rewardToConfirm;
    setRewardToConfirm(null);
    setPurchasingId(reward.id);
    buyItem(
      { itemId: reward.id },
      {
        onSuccess: () => {
          purchaseInFlightRef.current = false;
          setPurchasingId(null);
          setSuccessRewardData({
            name: reward.name,
            points: reward.price,
            iconUrl: reward.iconUrl,
          });
          setSuccessModalVisible(true);
          refetch();
          refetchInventory();
        },
        onError: (error: any) => {
          purchaseInFlightRef.current = false;
          setPurchasingId(null);
          setErrorMessage(
            error?.response?.data?.message ===
              "BAD_REQUEST_REWARD_LIMIT_REACHED"
              ? "Bạn đã đổi phần thưởng này rồi, hãy chờ đến đợt tiếp theo nhé!"
              : t("rewards.redeemErrorKid"),
          );
          setErrorModalVisible(true);
        },
      },
    );
  };

  const renderItem = ({ item }: { item: any }) => {
    const limitReached = isRewardLimitReached(item, inventory);
    const pendingInventory = inventory.find(
      (inv: any) =>
        inv.item?.id === item.id &&
        (inv.rewardStatus === "PENDING" || inv.deliveryStatus === "PENDING"),
    );
    const isPending = !!pendingInventory;

    return (
      <RewardCard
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
        statusTag={isPending ? "Chờ duyệt" : undefined}
        isVoiceOverEnabled={!!userObj?.isVoiceOver}
        onRedeem={() =>
          handleBuy(item.id, item.name, item.priceStars, item.imageUrl)
        }
        onPress={() => {
          setRewardInitialValues({
            name: item.name,
            iconUrl: item.imageUrl,
            points: item.priceStars,
            renewalType: item.renewalType,
            customRenewalDays: item.customRenewalDays,
          });
          setIsDetailModalVisible(true);
        }}
      />
    );
  };

  const userObj = (meProfile as any)?.data || meProfile;
  const kidName = userObj?.name || userObj?.fullName || authName || "Bé";
  const kidPoints =
    userObj?.starBalance ?? userObj?.stars ?? userObj?.points ?? 0;
  const kidAvatar = userObj?.avatarUrl || authAvatarUrl || undefined;

  return (
    <View style={styles.container}>
      {/* Header Profile + Title wrapped with bottom border */}
      <View className="bg-[#F8FAFC] border-b border-[#E2E8F0] pb-1">
        <KidProfileHeader
          kidId={userObj?.id}
          name={kidName}
          points={kidPoints}
          imageUrl={kidAvatar}
          style={{ paddingBottom: 8 }}
        />
        <View style={styles.titleContainer}>
          <Text style={styles.mainTitle}>{t("rewards.store")}</Text>
        </View>
      </View>

      <View className="flex-1 bg-[#F1F5F9]">
        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={Colors.light.primary} />
          </View>
        ) : items.length === 0 ? (
          <ScrollView
            contentContainerStyle={styles.emptyContainer}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[Colors.parent.primary]}
                tintColor={Colors.parent.primary}
              />
            }
          >
            <Text style={styles.emptyText}>{t("rewards.empty")}</Text>
          </ScrollView>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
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

              const renderSection = (title: string, icon: any, data: any[]) => {
                if (data.length === 0) return null;
                return (
                  <View style={styles.sectionContainer} key={title}>
                    <View style={styles.sectionHeader}>
                      <Text style={styles.sectionTitle}>{title}</Text>
                      <Ionicons name={icon as any} size={14} color="#94A3B8" />
                    </View>
                    {data.map((item) => (
                      <View key={item.id}>{renderItem({ item })}</View>
                    ))}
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
                  {renderSection(t("rewards.once"), "gift-outline", noneItems)}
                </>
              );
            })()}
          </ScrollView>
        )}
      </View>

      <KidRewardDetailModal
        visible={isDetailModalVisible}
        onClose={() => setIsDetailModalVisible(false)}
        name={rewardInitialValues.name}
        iconUrl={rewardInitialValues.iconUrl}
        points={rewardInitialValues.points}
        isVoiceOverEnabled={!!userObj?.isVoiceOver}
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
            ? t("rewards.redeemForSelf", {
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  titleContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  mainTitle: {
    ...Typography.h1,
    color: Colors.parent.text,
    fontSize: 26,
    marginTop: 0,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  emptyContainer: {
    padding: 40,
    alignItems: "center",
  },
  emptyText: {
    ...Typography.body1,
    color: Colors.light.tabIconDefault,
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
    color: "#64748B",
    textTransform: "uppercase",
    fontWeight: "600",
  },
});
