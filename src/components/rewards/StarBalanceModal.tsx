import { useTranslation } from "../../i18n/useTranslation";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Image,
  SectionList,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";
import { Typography } from "../../constants/Typography";
import { Colors } from "../../constants/Colors";
import * as Haptics from "expo-haptics";
import LottieView from "lottie-react-native";
import { useRef, useState, useMemo } from "react";
import { useAuthStore } from "../../store/useAuthStore";
import {
  getLedgerControllerGetHistoryQueryKey,
  useLedgerControllerGetHistory,
  useLedgerControllerClearHistory,
  useLedgerControllerResetBalance,
} from "../../api/ledger/ledger";
import { getAuthControllerGetMeQueryKey } from "../../api/authentication/authentication";
import { getFamilyControllerGetFamilyDetailsQueryKey } from "../../api/family-management/family-management";
import { TransactionDto } from "../../api/endpoints.schemas";
import { AdjustBalanceModal } from "./AdjustBalanceModal";
import { useQueryClient } from "@tanstack/react-query";
import { DropdownMenu } from "../ui/DropdownMenu";
import { ConfirmBottomSheet } from "../ui/ConfirmBottomSheet";
import { CustomRefreshControl } from "../ui/CustomRefreshControl";

export interface StarBalanceModalProps {
  visible: boolean;
  onClose: () => void;
  kidId?: string;
  kidName: string;
  points: number;
  avatarUrl?: string;
}

const HISTORY_FILTERS = [
  { label: "stars.filterAll", value: "ALL" },
  { label: "stars.filterChores", value: "CHORES" },
  { label: "stars.filterRewards", value: "REWARDS" },
  { label: "stars.filterManual", value: "MANUAL" },
] as const;

const isDetailTransaction = (transaction: TransactionDto) =>
  transaction.type === "SPEND" ||
  (transaction.type === "PENALTY" &&
    transaction.description?.startsWith("Chưa hoàn thành:") === true) ||
  (transaction.type === "EARN" &&
    transaction.description?.trim().startsWith("Hoàn thành việc nhà") === true);

const isPositiveStarAmount = (transaction: TransactionDto) =>
  transaction.amount > 0 &&
  transaction.type !== "SPEND" &&
  transaction.type !== "PENALTY";

const getSignedStarAmount = (transaction: TransactionDto) =>
  `${isPositiveStarAmount(transaction) ? "+" : "-"}${Math.abs(transaction.amount)}`;

const getHistoryDescription = (transaction: TransactionDto) =>
  transaction.description?.trim().replace(/^Bought item(?=$|[\s:])/i, "Đã đổi");

export function StarBalanceModal({
  visible,
  onClose,
  kidId,
  kidName,
  points,
  avatarUrl,
}: StarBalanceModalProps) {
  const { t, language } = useTranslation();
  const insets = useSafeAreaInsets();
  const lottieRef = useRef<LottieView>(null);
  const { role } = useAuthStore();
  const isParent = role === "PARENT";
  const queryClient = useQueryClient();

  const [filterType, setFilterType] =
    useState<(typeof HISTORY_FILTERS)[number]["value"]>("ALL");
  const filterOptions = HISTORY_FILTERS.map(({ label, value }) => ({
    label: t(label),
    value,
  }));
  const [filterVisible, setFilterVisible] = useState(false);
  const [adjustModalVisible, setAdjustModalVisible] = useState(false);
  const [selectedTransaction, setSelectedTransaction] =
    useState<TransactionDto | null>(null);

  const {
    data: historyData,
    isLoading,
    isRefetching,
    isLoadingError,
    refetch,
  } = useLedgerControllerGetHistory(
    kidId || "",
    { limit: 50, ...(filterType === "ALL" ? {} : { type: filterType }) },
    { query: { enabled: !!kidId && visible } },
  );

  const clearHistoryMutation = useLedgerControllerClearHistory();
  const resetBalanceMutation = useLedgerControllerResetBalance();

  const handlePressStar = () => {
    lottieRef.current?.reset();
    lottieRef.current?.play();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const handleReset = () => {
    if (!kidId) return;
    Alert.alert(t("stars.resetBalance"), t("stars.resetConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("stars.reset"),
        style: "destructive",
        onPress: () => {
          resetBalanceMutation.mutate(
            { childId: kidId },
            {
              onSuccess: () => {
                queryClient.invalidateQueries({
                  queryKey: getLedgerControllerGetHistoryQueryKey(kidId),
                });
                queryClient.invalidateQueries({
                  queryKey: getAuthControllerGetMeQueryKey(),
                });
                queryClient.invalidateQueries({
                  queryKey: getFamilyControllerGetFamilyDetailsQueryKey(),
                });
                Haptics.notificationAsync(
                  Haptics.NotificationFeedbackType.Success,
                );
              },
            },
          );
        },
      },
    ]);
  };

  const handleClearHistory = () => {
    if (!kidId) return;
    Alert.alert(t("stars.clearHistory"), t("stars.clearConfirm"), [
      { text: t("common.cancel"), style: "cancel" },
      {
        text: t("stars.clear"),
        style: "destructive",
        onPress: () => {
          clearHistoryMutation.mutate(
            { childId: kidId },
            {
              onSuccess: () => {
                queryClient.invalidateQueries({
                  queryKey: getLedgerControllerGetHistoryQueryKey(kidId),
                });
                Haptics.notificationAsync(
                  Haptics.NotificationFeedbackType.Success,
                );
              },
            },
          );
        },
      },
    ]);
  };

  const groupedHistory = useMemo(() => {
    if (!historyData?.data) return [];

    const groups: { [key: string]: TransactionDto[] } = {};
    historyData.data.forEach((txn) => {
      const dateStr = new Date(txn.createdAt)
        .toLocaleDateString(language, {
          weekday: "long",
          day: "numeric",
          month: "short",
        })
        .toLocaleUpperCase(language);
      if (!groups[dateStr]) groups[dateStr] = [];
      groups[dateStr].push(txn);
    });

    return Object.keys(groups).map((date) => ({
      title: date,
      data: groups[date],
    }));
  }, [historyData, language]);

  const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
    kidName || "Bé",
  )}&background=FEF3C7&color=F59E0B`;
  const displayAvatar = avatarUrl || fallbackAvatar;

  const renderHistoryItem = ({ item }: { item: TransactionDto }) => {
    const canShowDetails = isDetailTransaction(item);
    // If backend incorrectly stored SPEND as positive, treat it as negative anyway.
    const isPositive = isPositiveStarAmount(item);
    const amountColor = isPositive
      ? Colors.parent.success
      : Colors.parent.danger;

    let iconName = "star";
    let title =
      getHistoryDescription(item) || (isPositive ? "Nhận sao" : "Dùng sao");

    if (item.type === "TRANSFER") {
      iconName = "swap-horizontal";
      title = item.description || "Chuyển sao";
    } else if (item.type === "SPEND") {
      iconName = "gift";
    } else if (item.type === "PENALTY") {
      iconName = "remove-circle";
    } else if (!item.id) {
      // Manual
      iconName = "create";
      title = "Điều Chỉnh Số Dư";
    }

    return (
      <TouchableOpacity
        haptic={false}
        style={styles.historyItem}
        disabled={!canShowDetails}
        onPress={() => setSelectedTransaction(item)}
        accessibilityRole={canShowDetails ? "button" : undefined}
        accessibilityLabel={
          canShowDetails ? `Xem chi tiết giao dịch ${title}` : undefined
        }
      >
        <View style={styles.historyIconBox}>
          <Ionicons name={iconName as any} size={20} color="#FFF" />
        </View>
        <Text style={styles.historyTitle} numberOfLines={1}>
          {title}
        </Text>
        <View style={styles.historyAmountBox}>
          <Text style={[styles.historyAmountText, { color: amountColor }]}>
            {getSignedStarAmount(item)}
          </Text>
          <Ionicons name="star" size={16} color="#F59E0B" />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.modalContainer}>
        {/* Header */}
        <View
          style={[styles.modalHeader, { paddingTop: Math.max(insets.top, 16) }]}
        >
          <TouchableOpacity
            haptic={false}
            onPress={onClose}
            style={styles.headerBtn}
            accessibilityRole="button"
            accessibilityLabel={t("common.back")}
          >
            <Ionicons name="chevron-back" size={24} color="#F59E0B" />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>{t("stars.balance")}</Text>
          <View style={styles.headerRight} />
        </View>

        <View style={styles.contentContainer}>
          {/* Avatar & Points Section */}
          <View style={styles.profileSection}>
            <View style={styles.avatarCircle}>
              <Image
                source={{ uri: displayAvatar }}
                style={styles.avatarImg}
                resizeMode="cover"
              />
            </View>
            <View style={styles.profileCopy}>
              <Text style={styles.kidName} numberOfLines={2}>
                {kidName}
              </Text>

              <TouchableOpacity
                style={styles.pointsBadge}
                onPress={handlePressStar}
                activeOpacity={0.7}
              >
                <Text
                  style={styles.pointsNumber}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.7}
                >
                  {new Intl.NumberFormat(language).format(points)}
                </Text>
                <LottieView
                  ref={lottieRef}
                  source={require("../../../assets/lottie/star.json")}
                  autoPlay={true}
                  loop={false}
                  style={{ width: 32, height: 32, transform: [{ scale: 2 }] }}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Action Buttons (Parent Only) */}
          {isParent && (
            <View style={styles.actionsRow}>
              <TouchableOpacity
                haptic={false}
                style={styles.actionBtn}
                onPress={() => setAdjustModalVisible(true)}
                accessibilityRole="button"
              >
                <Text style={styles.actionIcon}>+/-</Text>
                <Text style={styles.actionText}>{t("stars.adjust")}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={handleReset}
                accessibilityRole="button"
              >
                <Ionicons
                  name="refresh"
                  size={20}
                  color={Colors.parent.danger}
                />
                <Text style={[styles.actionText, styles.resetActionText]}>
                  {t("stars.reset")}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* History Section */}
          <View style={styles.historySection}>
            <View style={styles.historyHeader}>
              <Text style={styles.sectionTitle}>{t("stars.history")}</Text>
              {isParent && (
                <TouchableOpacity
                  onPress={handleClearHistory}
                  style={styles.clearButton}
                  accessibilityRole="button"
                >
                  <Text style={styles.clearText}>{t("stars.clear")}</Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.filterContainer}>
              <TouchableOpacity
                haptic={false}
                style={styles.filterBox}
                onPress={() => setFilterVisible(true)}
                accessibilityRole="button"
              >
                <Text style={styles.filterText}>
                  {
                    filterOptions.find((option) => option.value === filterType)
                      ?.label
                  }
                </Text>
                <Feather name="chevron-down" size={16} color="#64748B" />
              </TouchableOpacity>
            </View>

            <SectionList
              sections={groupedHistory}
              keyExtractor={(item) => item.id}
              renderItem={renderHistoryItem}
              renderSectionHeader={({ section: { title } }) => (
                <Text style={styles.sectionDate}>{title}</Text>
              )}
              showsVerticalScrollIndicator={false}
              alwaysBounceVertical
              contentContainerStyle={styles.historyListContent}
              refreshControl={
                kidId && visible ? (
                  <CustomRefreshControl
                    refreshing={isRefetching}
                    onRefresh={() => void refetch({ cancelRefetch: false })}
                  />
                ) : undefined
              }
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  {isLoading ? (
                    <ActivityIndicator
                      size="large"
                      color={Colors.parent.primary}
                    />
                  ) : isLoadingError ? (
                    <>
                      <Text style={styles.emptyText}>
                        {t("stars.historyError")}
                      </Text>
                      <TouchableOpacity
                        style={styles.clearButton}
                        accessibilityRole="button"
                        onPress={() => void refetch()}
                      >
                        <Text style={styles.filterText}>
                          {t("common.retry")}
                        </Text>
                      </TouchableOpacity>
                    </>
                  ) : (
                    <>
                      <LottieView
                        source={require("../../../assets/lottie/history-ghost.json")}
                        autoPlay
                        loop
                        style={{
                          width: 180,
                          height: 180,
                          transform: [{ scale: 1.5 }],
                        }}
                      />
                      <Text style={styles.emptyText}>
                        {t(
                          filterType === "ALL"
                            ? "stars.noHistory"
                            : "stars.noMatchingHistory",
                        )}
                      </Text>
                    </>
                  )}
                </View>
              }
            />
          </View>
        </View>
      </View>

      <DropdownMenu
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        options={filterOptions}
        selectedValue={filterType}
        onSelect={(value) => {
          const option = HISTORY_FILTERS.find(
            (filter) => filter.value === value,
          );
          if (option) setFilterType(option.value);
        }}
      />

      <ConfirmBottomSheet
        visible={
          selectedTransaction !== null &&
          isDetailTransaction(selectedTransaction)
        }
        title={t("stars.transactionDescription")}
        message={
          selectedTransaction ? (
            <>
              {getHistoryDescription(selectedTransaction) ||
                t("stars.noDescription")}
              {"\nSố sao: "}
              <Text
                style={[
                  styles.detailAmount,
                  {
                    color: isPositiveStarAmount(selectedTransaction)
                      ? Colors.parent.success
                      : Colors.parent.danger,
                  },
                ]}
              >
                {getSignedStarAmount(selectedTransaction)}{" "}
                <Ionicons name="star" size={20} color={Colors.parent.warning} />
              </Text>
            </>
          ) : (
            ""
          )
        }
        confirmOnly
        confirmLabel={t("common.close")}
        onCancel={() => setSelectedTransaction(null)}
        onConfirm={() => setSelectedTransaction(null)}
      />

      {kidId && (
        <AdjustBalanceModal
          visible={adjustModalVisible}
          onClose={() => setAdjustModalVisible(false)}
          kidId={kidId}
          currentBalance={points}
        />
      )}
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: "#F8FAFC",
  },
  headerBtn: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    width: 44,
    height: 44,
    justifyContent: "center",
  },
  modalTitle: {
    flex: 1,
    textAlign: "center",
    ...Typography.h3,
    fontFamily: "Roboto",
    color: Colors.parent.text,
    fontSize: 20,
    fontWeight: "bold",
  },
  headerRight: {
    width: 44,
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  profileSection: {
    flexDirection: "row",
    gap: 16,
    alignItems: "center",
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  profileCopy: {
    flex: 1,
    minWidth: 0,
  },
  avatarCircle: {
    flexShrink: 0,
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    overflow: "hidden",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
  },
  kidName: {
    ...Typography.h3,
    fontFamily: "Roboto",
    color: Colors.parent.text,
    marginBottom: 4,
  },
  pointsBadge: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  pointsNumber: {
    flexShrink: 1,
    ...Typography.h2,
    fontFamily: "Roboto",
    color: Colors.parent.secondary,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  actionBtn: {
    minHeight: 52,
    paddingHorizontal: 12,
    flex: 1,
    backgroundColor: "#FFF",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    flexDirection: "row",
    gap: 8,
  },
  actionIcon: {
    ...Typography.bodyLarge,
    fontFamily: "Roboto",
    color: Colors.parent.primary,
    fontWeight: "bold",
  },
  actionText: {
    flexShrink: 1,
    textAlign: "center",
    ...Typography.bodyMedium,
    fontFamily: "Roboto",
    color: Colors.parent.primary,
    fontWeight: "500",
  },
  resetActionText: {
    color: Colors.parent.danger,
  },
  historySection: {
    flex: 1,
  },
  historyListContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  sectionTitle: {
    ...Typography.h3,
    fontFamily: "Roboto",
    color: Colors.parent.text,
  },
  clearText: {
    ...Typography.bodyMedium,
    fontFamily: "Roboto",
    color: "#64748B",
  },
  clearButton: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  filterContainer: {
    marginBottom: 16,
    paddingHorizontal: 8,
  },
  filterBox: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: "flex-start",
    gap: 4,
  },
  filterText: {
    ...Typography.bodySmall,
    fontFamily: "Roboto",
    color: "#64748B",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 40,
    gap: 16,
  },
  emptyText: {
    ...Typography.bodyMedium,
    fontFamily: "Roboto",
    fontSize: 16,
    color: "#64748B",
    fontWeight: "500",
    textAlign: "center",
  },
  sectionDate: {
    ...Typography.bodySmall,
    fontFamily: "Roboto",
    fontSize: 13,
    color: "#94A3B8",
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
    paddingHorizontal: 8,
  },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 16,
    marginBottom: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  historyIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#F59E0B",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  historyTitle: {
    flex: 1,
    ...Typography.bodyMedium,
    fontFamily: "Roboto",
    color: Colors.parent.text,
    fontWeight: "500",
    marginRight: 8,
  },
  historyAmountBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  historyAmountText: {
    ...Typography.bodyMedium,
    fontFamily: "Roboto",
    fontWeight: "bold",
  },
  detailAmount: {
    ...Typography.bodyMedium,
    fontFamily: "Roboto",
    fontWeight: "bold",
  },
  smallStarIcon: {
    width: 16,
    height: 16,
  },
});
