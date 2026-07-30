import React from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  Alert,
  ActivityIndicator,
  Platform,
  StatusBar,
} from "react-native";
import { Typography } from "../../src/constants/Typography";
import { Colors } from "../../src/constants/Colors";
import { CandyCard } from "../../src/components/ui/CandyCard";
import { PrimaryButton } from "../../src/components/ui/PrimaryButton";
import {
  useShopControllerGetShopItems,
  useShopControllerBuyItem,
} from "../../src/api/shop-inventory/shop-inventory";
import { useAuthStore } from "../../src/store/useAuthStore";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function StoreScreen() {
  const insets = useSafeAreaInsets();
  const token = useAuthStore((state) => state.token);

  const {
    data: items = [],
    isLoading,
    refetch,
  } = useShopControllerGetShopItems({
    query: {
      enabled: !!token,
    },
  });

  const { mutate: buyItem, isPending: isBuying } = useShopControllerBuyItem();

  const handleBuy = (itemId: string, itemName: string, price: number) => {
    Alert.alert(
      "Xác nhận",
      `Bạn có muốn dùng ${price} sao để đổi "${itemName}" không?`,
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Đồng ý",
          onPress: () => {
            buyItem(
              { itemId },
              {
                onSuccess: () => {
                  Alert.alert("Thành công", "Bạn đã đổi thưởng thành công!");
                  refetch();
                },
                onError: () => {
                  Alert.alert(
                    "Lỗi",
                    "Không thể đổi thưởng. Bạn có đủ sao không?",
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
    <CandyCard style={styles.cardContainer}>
      <View style={styles.imageContainer}>
        {item.imageUrl ? (
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.itemImage}
            resizeMode="contain"
          />
        ) : (
          <Ionicons
            name="gift-outline"
            size={48}
            color={Colors.light.primary}
          />
        )}
      </View>
      <Text style={styles.itemName} numberOfLines={2}>
        {item.name}
      </Text>

      <PrimaryButton
        title={`${item.price} ⭐`}
        onPress={() => handleBuy(item.id, item.name, item.price)}
        disabled={isBuying}
        style={styles.buyButton}
      />
    </CandyCard>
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
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.row}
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
  row: {
    justifyContent: "space-between",
    marginBottom: 16,
  },
  cardContainer: {
    width: "48%",
    padding: 12,
    alignItems: "center",
  },
  imageContainer: {
    width: 80,
    height: 80,
    backgroundColor: "#F1F5F9",
    borderRadius: 40,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  itemImage: {
    width: 60,
    height: 60,
  },
  itemName: {
    ...Typography.subtitle1,
    textAlign: "center",
    marginBottom: 12,
    height: 40,
  },
  buyButton: {
    width: "100%",
    paddingVertical: 10,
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
