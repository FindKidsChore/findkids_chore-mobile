import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Alert,
  ActivityIndicator,
  Platform,
  StatusBar,
} from "react-native";
import { Typography } from "../../src/constants/Typography";
import { Colors } from "../../src/constants/Colors";
import { RewardCard } from "../../src/components/rewards/RewardCard";
import {
  useShopControllerGetShopItems,
  useShopControllerBuyItem,
} from "../../src/api/shop-inventory/shop-inventory";
import { useAuthStore } from "../../src/store/useAuthStore";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function StoreScreen() {
  const insets = useSafeAreaInsets();
  const { token, userId } = useAuthStore();

  const {
    data: items = [],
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

  const { mutate: buyItem, isPending: isBuying } = useShopControllerBuyItem();
  const [purchasingId, setPurchasingId] = React.useState<string | null>(null);

  const handleBuy = (itemId: string, itemName: string, price: number) => {
    Alert.alert(
      "Xác nhận",
      `Bạn có muốn dùng ${price} sao để đổi "${itemName}" không?`,
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Đồng ý",
          onPress: () => {
            setPurchasingId(itemId);
            buyItem(
              { itemId },
              {
                onSuccess: () => {
                  setPurchasingId(null);
                  Alert.alert("Thành công", "Bạn đã đổi thưởng thành công!");
                  refetch();
                },
                onError: (error: any) => {
                  setPurchasingId(null);
                  Alert.alert(
                    "Lỗi",
                    error?.response?.data?.message ===
                      "BAD_REQUEST_REWARD_LIMIT_REACHED"
                      ? "Bạn đã đổi phần thưởng này rồi, hãy chờ đến đợt tiếp theo nhé!"
                      : "Không thể đổi thưởng. Bạn có đủ sao không?",
                  );
                },
              },
            );
          },
        },
      ],
    );
  };

  const renderItem = ({ item }: { item: any }) => (
    <RewardCard
      id={item.id}
      name={item.name}
      iconUrl={item.imageUrl}
      price={item.priceStars}
      showRedeemButton={true}
      isRedeeming={isBuying && purchasingId === item.id}
      onRedeem={() => handleBuy(item.id, item.name, item.priceStars)}
    />
  );

  const statusBarHeight =
    Platform.OS === "android" ? StatusBar.currentHeight || 24 : 0;
  const safeTop = insets.top > 0 ? insets.top : statusBarHeight;
  const paddingTop = safeTop + (Platform.OS === "android" ? 28 : 12);

  return (
    <View style={[styles.container, { paddingTop }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Cửa hàng</Text>
      </View>

      {isLoading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.light.primary} />
        </View>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          renderItem={renderItem}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Chưa có phần thưởng nào.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    ...Typography.h1,
    color: Colors.light.text,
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
});
