import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  StatusBar,
} from "react-native";
import { Typography } from "../../src/constants/Typography";
import { Colors } from "../../src/constants/Colors";
import { useAuthStore } from "../../src/store/useAuthStore";
import { PrimaryButton } from "../../src/components/ui/PrimaryButton";
import { AvatarBadge } from "../../src/components/profile/AvatarBadge";
import { CandyCard } from "../../src/components/ui/CandyCard";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useShopControllerGetInventory,
  useShopControllerEquipItem,
} from "../../src/api/shop-inventory/shop-inventory";
import { Ionicons } from "@expo/vector-icons";
import { useLogout } from "../../src/hooks/useAuthQueries";
import { useRouter } from "expo-router";
import { LoadingOverlay } from "../../src/components/ui/LoadingOverlay";
import { ConfirmBottomSheet } from "../../src/components/ui/ConfirmBottomSheet";
import { useRef, useState } from "react";

export default function ProfileScreen() {
  const { name, avatarUrl, logout, token } = useAuthStore();
  const { mutate: logoutApi, isPending: isLoggingOut } = useLogout();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [logoutConfirmVisible, setLogoutConfirmVisible] = useState(false);
  const logoutStartedRef = useRef(false);

  const {
    data: rawInventory = [],
    isLoading,
    refetch,
  } = useShopControllerGetInventory(
    {},
    {
      query: {
        enabled: !!token,
      },
    },
  );

  const inventory = rawInventory.filter(
    (inv: any) =>
      inv.item?.type !== "REAL_REWARD" && inv.item?.itemType !== "REAL_REWARD",
  );

  const { mutate: equipItem, isPending: isEquipping } =
    useShopControllerEquipItem();

  const handleEquip = (
    inventoryId: string,
    itemName: string,
    isEquipped: boolean,
  ) => {
    const actionText = isEquipped ? "Tháo" : "Sử dụng";
    Alert.alert("Xác nhận", `Bạn có muốn ${actionText} "${itemName}" không?`, [
      { text: "Hủy", style: "cancel" },
      {
        text: "Đồng ý",
        onPress: () => {
          equipItem(
            { id: inventoryId, data: { isEquipped: !isEquipped } },
            {
              onSuccess: () => {
                refetch();
              },
              onError: () => {
                Alert.alert("Lỗi", `Không thể ${actionText} vật phẩm.`);
              },
            },
          );
        },
      },
    ]);
  };

  const renderInventoryItem = ({ item }: { item: any }) => {
    const isEquipped = item.isEquipped;
    const shopItem = item.item; // Assumes InventoryDto has { item: ShopItemDto }

    return (
      <CandyCard
        style={[styles.cardContainer, isEquipped && styles.equippedCard]}
      >
        <View style={styles.imageContainer}>
          {shopItem?.imageUrl ? (
            <Image
              source={{ uri: shopItem.imageUrl }}
              style={styles.itemImage}
              resizeMode="contain"
            />
          ) : (
            <Ionicons
              name="star"
              size={40}
              color={
                isEquipped ? Colors.light.primary : Colors.light.tabIconDefault
              }
            />
          )}
        </View>
        <Text style={styles.itemName} numberOfLines={2}>
          {shopItem?.name}
        </Text>

        <PrimaryButton
          title={isEquipped ? "Đang dùng" : "Sử dụng"}
          variant={isEquipped ? "secondary" : "primary"}
          onPress={() => handleEquip(item.id, shopItem?.name, isEquipped)}
          disabled={isEquipping}
          style={styles.equipButton}
        />
      </CandyCard>
    );
  };

  const statusBarHeight =
    Platform.OS === "android" ? StatusBar.currentHeight || 24 : 0;
  const safeTop = insets.top > 0 ? insets.top : statusBarHeight;
  const paddingTop = safeTop + (Platform.OS === "android" ? 28 : 12);

  return (
    <View style={[styles.container, { paddingTop }]}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Hồ sơ của Bé</Text>
      </View>

      <View style={styles.profileSection}>
        <AvatarBadge
          name={name || "Bé ngoan"}
          imageUrl={avatarUrl || undefined}
          size="large"
        />
        <View style={styles.levelContainer}>
          <Text style={styles.levelText}>Cấp 1 - Tập việc nhà</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: "40%" }]} />
          </View>
        </View>
      </View>

      <View style={styles.inventorySection}>
        <Text style={styles.sectionTitle}>Kho đồ của bạn</Text>
        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={Colors.light.primary} />
          </View>
        ) : (
          <FlatList
            data={inventory}
            keyExtractor={(item) => item.id}
            numColumns={2}
            contentContainerStyle={styles.listContent}
            columnWrapperStyle={styles.row}
            renderItem={renderInventoryItem}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons
                  name="basket-outline"
                  size={48}
                  color={Colors.light.tabIconDefault}
                />
                <Text style={styles.emptyText}>Kho đồ đang trống.</Text>
                <Text style={styles.emptySubText}>
                  Hãy làm việc nhà để đổi quà nhé!
                </Text>
              </View>
            }
          />
        )}
      </View>

      <View style={styles.footer}>
        <PrimaryButton
          title="Đăng xuất"
          variant="danger"
          onPress={() => {
            if (!isLoggingOut && !logoutStartedRef.current)
              setLogoutConfirmVisible(true);
          }}
        />
      </View>
      <ConfirmBottomSheet
        visible={logoutConfirmVisible}
        title="Đăng xuất"
        message="Bạn có chắc chắn muốn đăng xuất không?"
        onCancel={() => setLogoutConfirmVisible(false)}
        onConfirm={() => {
          if (logoutStartedRef.current) return;
          logoutStartedRef.current = true;
          setLogoutConfirmVisible(false);
          logoutApi(undefined, {
            onSettled: () => {
              logout();
              router.replace("/(auth)/sign-in");
            },
          });
        }}
      />
      <LoadingOverlay visible={isLoggingOut} message="Đang đăng xuất..." />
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
    alignItems: "center",
  },
  headerTitle: {
    ...Typography.h1,
    color: Colors.light.text,
  },
  profileSection: {
    alignItems: "center",
    paddingVertical: 20,
    backgroundColor: Colors.light.card,
    marginHorizontal: 16,
    borderRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    marginBottom: 20,
  },
  levelContainer: {
    marginTop: 16,
    width: "80%",
    alignItems: "center",
  },
  levelText: {
    ...Typography.subtitle2,
    color: Colors.light.primary,
    marginBottom: 8,
  },
  progressBar: {
    width: "100%",
    height: 12,
    backgroundColor: "#E2E8F0",
    borderRadius: 6,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.light.primary,
    borderRadius: 6,
  },
  inventorySection: {
    flex: 1,
  },
  sectionTitle: {
    ...Typography.h3,
    marginHorizontal: 20,
    marginBottom: 10,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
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
  equippedCard: {
    borderColor: Colors.light.primary,
    borderWidth: 2,
  },
  imageContainer: {
    width: 60,
    height: 60,
    backgroundColor: "#F1F5F9",
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  itemImage: {
    width: 45,
    height: 45,
  },
  itemName: {
    ...Typography.bodyMedium,
    textAlign: "center",
    marginBottom: 10,
    height: 36,
  },
  equipButton: {
    width: "100%",
    paddingVertical: 8,
  },
  emptyContainer: {
    padding: 40,
    alignItems: "center",
    marginTop: 20,
  },
  emptyText: {
    ...Typography.h3,
    color: Colors.light.text,
    marginTop: 12,
  },
  emptySubText: {
    ...Typography.body1,
    color: Colors.light.tabIconDefault,
    marginTop: 8,
    textAlign: "center",
  },
  footer: {
    padding: 20,
    paddingBottom: 40,
  },
});
