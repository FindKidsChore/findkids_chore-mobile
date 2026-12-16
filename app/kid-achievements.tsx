import { useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Redirect, Stack, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ACHIEVEMENT_ARTWORK,
  ACHIEVEMENT_GROUPS,
  type AchievementArtwork,
} from "../src/constants/Achievements";
import { Colors } from "../src/constants/Colors";
import { useAuthStore } from "../src/store/useAuthStore";
import { useTranslation } from "../src/i18n/useTranslation";
import { SpeechButton } from "../src/components/ui/SpeechButton";
import { BadgeImage } from "../src/components/achievements/BadgeImage";
import { useAchievements } from "../src/hooks/useAchievements";
import { useAchievementsControllerSeen } from "../src/api/achievements/achievements";

export default function KidAchievements() {
  const role = useAuthStore((state) => state.role);
  if (role !== "KID") return <Redirect href="/" />;
  return <BadgeCollection />;
}

function BadgeCollection() {
  const { language, t } = useTranslation();
  const vi = language === "vi";
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const [filter, setFilter] = useState<"all" | "earned">("all");
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [selected, setSelected] = useState<AchievementArtwork | null>(null);
  const { data, isLoading, isError, refetch, isRefetching } = useAchievements();
  const { mutateAsync: markSeen, isPending: savingSeen } =
    useAchievementsControllerSeen();
  const [seenError, setSeenError] = useState(false);
  const selectedState = data?.items.find((item) => item.code === selected?.id);
  const closeDetail = async () => {
    if (savingSeen) return;
    if (selectedState?.isNew && selected) {
      try {
        await markSeen({ code: selected.id });
        await refetch();
      } catch {
        setSeenError(true);
        setSelected(null);
        return;
      }
    }
    setSeenError(false);
    setSelected(null);
  };
  const groups = ACHIEVEMENT_GROUPS.map((group) => ({
    ...group,
    ids: group.ids.filter((id) => {
      const item = data?.items.find((badge) => badge.code === id);
      return !!item && (filter === "all" || item.unlocked);
    }),
  })).filter((group) => group.ids.length > 0);
  const columns = width < 350 || fontScale > 1.2 ? 2 : 3;
  // Subtract card borders and round down so the third tile cannot wrap.
  const tileWidth = Math.floor(
    (width - 40 - 28 - 2 - (columns - 1) * 8) / columns,
  );
  const back = () =>
    router.canGoBack() ? router.back() : router.replace("/(kid)/chores");
  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false, gestureEnabled: true }} />
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          onPress={back}
          style={styles.iconButton}
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
        >
          <Ionicons name="arrow-back" size={24} color="#292524" />
        </Pressable>
        <Text style={styles.headerTitle}>
          {vi ? "Kho huy hiệu của con" : "Your badge collection"}
        </Text>
      </View>
      <ScrollView
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
          />
        }
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.summary}>
          <View style={styles.summaryStar}>
            <Ionicons name="star" size={34} color="#F59E0B" />
          </View>
          <View style={{ flex: 1, gap: 5 }}>
            <Text style={styles.summaryTitle}>
              {data
                ? vi
                  ? `${data.unlockedCount}/${data.total} huy hiệu đã đạt`
                  : `${data.unlockedCount}/${data.total} badges earned`
                : vi
                  ? "Kho huy hiệu"
                  : "Badge collection"}
            </Text>
            <Text style={styles.summaryText}>
              {vi
                ? "Mỗi việc tốt là một bước tiến nhỏ!"
                : "Every good deed is a little step forward!"}
            </Text>
          </View>
        </View>
        {isLoading && (
          <ActivityIndicator
            size="large"
            color="#65A30D"
            accessibilityLabel={vi ? "Đang tải huy hiệu" : "Loading badges"}
          />
        )}
        {seenError && !selected && (
          <Text style={styles.emptyText}>
            {vi
              ? "Chưa lưu được đã xem. Huy hiệu vẫn được giữ, con mở lại khi có mạng nhé."
              : "Could not save acknowledgement. Your badge is safe; reopen it when online."}
          </Text>
        )}
        {isError && (
          <Pressable
            style={styles.empty}
            onPress={() => void refetch()}
            accessibilityRole="button"
          >
            <Text style={styles.emptyText}>
              {vi
                ? "Chưa tải được huy hiệu. Chạm để thử lại."
                : "Could not load badges. Tap to retry."}
            </Text>
          </Pressable>
        )}
        <View style={styles.filters}>
          {(["all", "earned"] as const).map((value) => (
            <Pressable
              key={value}
              onPress={() => setFilter(value)}
              style={[styles.filter, filter === value && styles.filterActive]}
              accessibilityRole="tab"
              accessibilityState={{ selected: filter === value }}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === value && styles.filterTextActive,
                ]}
              >
                {value === "all"
                  ? vi
                    ? "Tất cả"
                    : "All"
                  : vi
                    ? "Đã đạt"
                    : "Earned"}
              </Text>
            </Pressable>
          ))}
        </View>
        {groups.length > 0 ? (
          groups.map((group) => {
            const closed = collapsed.includes(group.id);
            return (
              <View key={group.id} style={styles.group}>
                <Pressable
                  style={styles.groupHeader}
                  onPress={() =>
                    setCollapsed((previous) =>
                      closed
                        ? previous.filter((id) => id !== group.id)
                        : [...previous, group.id],
                    )
                  }
                  accessibilityRole="button"
                  accessibilityState={{ expanded: !closed }}
                >
                  <Ionicons name={group.icon} size={21} color={group.color} />
                  <Text style={styles.groupTitle}>{group.name[language]}</Text>
                  <Ionicons
                    name={closed ? "chevron-down" : "chevron-up"}
                    size={18}
                    color="#A8A29E"
                  />
                </Pressable>
                {!closed && (
                  <View style={[styles.grid]}>
                    {group.ids.map((id) => {
                      const badge = ACHIEVEMENT_ARTWORK.find(
                        (item) => item.id === id,
                      )!;
                      const state = data!.items.find(
                        (item) => item.code === id,
                      )!;
                      return (
                        <Pressable
                          key={id}
                          style={[styles.tile, { width: tileWidth }]}
                          onPress={() => setSelected(badge)}
                          accessibilityRole="button"
                          accessibilityLabel={
                            vi
                              ? `Khám phá huy hiệu ${badge.name.vi}`
                              : `Explore the ${badge.name.en} badge`
                          }
                        >
                          <BadgeImage
                            uri={state.imageUrl}
                            fallback={badge.image}
                            style={[
                              styles.badge,
                              {
                                width: tileWidth,
                                height: tileWidth * 1.07,
                                opacity: state.unlocked ? 1 : 0.35,
                              },
                            ]}
                            resizeMode="contain"
                          />
                          <Text style={styles.badgeName}>
                            {(badge.shortName ?? badge.name)[language]}
                          </Text>
                          <Text style={styles.summaryText}>
                            {state.isNew
                              ? vi
                                ? "✨ Mới!"
                                : "✨ New!"
                              : state.unlocked
                                ? vi
                                  ? "✓ Đã đạt"
                                  : "✓ Earned"
                                : `🔒 ${state.progress}/${state.target}`}
                          </Text>
                          {!state.unlocked && (
                            <View
                              style={{
                                height: 5,
                                width: "80%",
                                borderRadius: 3,
                                backgroundColor: "#E7E5E4",
                                marginTop: 5,
                              }}
                            >
                              <View
                                style={{
                                  height: 5,
                                  width: `${Math.min(100, (state.progress / state.target) * 100)}%`,
                                  borderRadius: 3,
                                  backgroundColor: "#8CC63F",
                                }}
                              />
                            </View>
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>
            );
          })
        ) : data && filter === "earned" ? (
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Ionicons name="ribbon-outline" size={42} color="#D97706" />
            </View>
            <Text style={styles.emptyTitle}>
              {vi ? "Góc thành tựu của con" : "Your achievements corner"}
            </Text>
            <Text style={styles.emptyText}>
              {vi
                ? "Hoàn thành nhiệm vụ để nhận huy hiệu đầu tiên nhé!"
                : "Complete a task to earn your first badge!"}
            </Text>
            <Pressable
              style={styles.primaryButton}
              onPress={() => setFilter("all")}
              accessibilityRole="button"
            >
              <Text style={styles.primaryText}>
                {vi ? "Khám phá huy hiệu" : "Explore badges"}
              </Text>
            </Pressable>
          </View>
        ) : null}
        {filter === "all" && (
          <Text style={styles.footer}>
            {vi
              ? "Cùng cố gắng mỗi ngày nhé!"
              : "Keep trying a little every day!"}
          </Text>
        )}
      </ScrollView>
      <Modal
        visible={!!selected}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={() => void closeDetail()}
      >
        <View style={styles.backdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => void closeDetail()}
            accessibilityRole="button"
            accessibilityLabel={t("common.close")}
          />
          <View
            style={[
              styles.detailSheet,
              {
                paddingBottom: Math.max(24, insets.bottom + 16),
                maxHeight: "90%",
              },
            ]}
            accessibilityViewIsModal
          >
            <View style={styles.handle} />
            <Pressable
              style={styles.close}
              onPress={() => void closeDetail()}
              accessibilityRole="button"
              accessibilityLabel={t("common.close")}
            >
              <Ionicons name="close" size={22} color="#78716C" />
            </Pressable>
            {selected && (
              <ScrollView
                contentContainerStyle={styles.detailContent}
                showsVerticalScrollIndicator={false}
              >
                <View style={styles.badgeHalo}>
                  <BadgeImage
                    uri={selectedState?.imageUrl}
                    fallback={selected.image}
                    style={styles.largeBadge}
                    resizeMode="contain"
                  />
                </View>
                <Text style={styles.collectionPill}>
                  {selectedState?.isNew
                    ? vi
                      ? "🎉 Chúc mừng con!"
                      : "🎉 Well done!"
                    : selectedState?.unlocked
                      ? vi
                        ? "Đã đạt"
                        : "Earned"
                      : vi
                        ? "Cùng cố gắng nhé!"
                        : "Keep going!"}
                </Text>
                <Text style={styles.detailTitle}>
                  {selected.name[language]}
                </Text>
                <Text style={styles.detailDescription}>
                  {selected.description[language]}
                </Text>
                <Text style={styles.summaryText}>
                  {selectedState?.unlockedAt
                    ? new Date(selectedState.unlockedAt).toLocaleDateString(
                        vi ? "vi-VN" : "en-US",
                        { timeZone: "Asia/Ho_Chi_Minh" },
                      )
                    : `${selectedState?.progress ?? 0}/${selectedState?.target ?? 0}`}
                </Text>
                {seenError && (
                  <Text style={styles.emptyText}>
                    {vi
                      ? "Chưa lưu được. Con thử lại nhé."
                      : "Could not save. Please try again."}
                  </Text>
                )}
                <View style={styles.listenRow}>
                  <SpeechButton
                    text={`${selected.name[language]}. ${selected.description[language]}`}
                    stopOnClose
                    label={vi ? "Nghe giới thiệu" : "Listen"}
                    accessibilityLabel={
                      vi
                        ? "Nghe giới thiệu huy hiệu"
                        : "Listen to the badge description"
                    }
                  />
                </View>
                <Pressable
                  style={[styles.primaryButton, { width: "100%" }]}
                  onPress={() => void closeDetail()}
                  disabled={savingSeen}
                  accessibilityRole="button"
                >
                  <Text style={styles.primaryText}>
                    {vi ? "Tuyệt quá!" : "Wonderful!"}
                  </Text>
                </Pressable>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#FFFBEB" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  iconButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: 21,
    lineHeight: 28,
    fontWeight: "800",
    color: "#292524",
  },
  scrollContent: { paddingHorizontal: 20, gap: 14 },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    backgroundColor: "#FFF",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#F2E6C9",
  },
  summaryStar: {
    width: 54,
    height: 58,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEF3C7",
    borderRadius: 18,
  },
  summaryTitle: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: "800",
    color: "#292524",
  },
  summaryText: { fontSize: 13, lineHeight: 19, color: "#78716C" },
  filters: {
    flexDirection: "row",
    backgroundColor: "#FFF",
    borderRadius: 24,
    padding: 4,
    borderWidth: 1,
    borderColor: "#EDE5D1",
  },
  filter: {
    flex: 1,
    minHeight: 44,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  filterActive: { backgroundColor: Colors.parent.primary },
  filterText: { fontSize: 15, fontWeight: "700", color: "#57534E" },
  filterTextActive: { color: "#FFF" },
  group: {
    borderRadius: 22,
    padding: 14,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#F1E8D4",
  },
  groupHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 44,
    marginBottom: 6,
  },
  groupTitle: { flex: 1, fontSize: 16, fontWeight: "700", color: "#292524" },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    alignItems: "flex-start",
  },
  tile: { alignItems: "center", paddingVertical: 5, gap: 8, minHeight: 48 },
  badge: { maxWidth: 150, maxHeight: 164 },
  badgeName: {
    width: "100%",
    fontSize: 12,
    lineHeight: 17,
    fontWeight: "700",
    color: "#44403C",
    textAlign: "center",
    paddingHorizontal: 2,
  },
  footer: {
    textAlign: "center",
    fontSize: 13,
    color: "#A8A29E",
    paddingVertical: 8,
  },
  empty: {
    padding: 24,
    gap: 16,
    alignItems: "center",
    backgroundColor: "#FFF",
    borderRadius: 24,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyTitle: {
    fontSize: 21,
    fontWeight: "800",
    color: "#292524",
    textAlign: "center",
  },
  emptyText: {
    fontSize: 15,
    lineHeight: 23,
    textAlign: "center",
    color: "#78716C",
  },
  primaryButton: {
    minHeight: 50,
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.parent.primary,
  },
  primaryText: { fontSize: 16, fontWeight: "700", color: "#FFF" },
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15,23,42,0.45)",
  },
  detailSheet: {
    paddingTop: 12,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: "#FFFBEB",
    alignItems: "center",
  },
  handle: { width: 36, height: 4, borderRadius: 2, backgroundColor: "#E7DBC4" },
  close: {
    position: "absolute",
    top: 12,
    right: 16,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  detailContent: { padding: 24, alignItems: "center", gap: 16 },
  badgeHalo: {
    width: 208,
    height: 216,
    borderRadius: 104,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEF3C7",
  },
  largeBadge: { width: 186, height: 204 },
  collectionPill: {
    fontSize: 12,
    fontWeight: "600",
    color: "#92400E",
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  detailTitle: {
    fontSize: 26,
    lineHeight: 34,
    fontWeight: "800",
    color: "#292524",
    textAlign: "center",
  },
  detailDescription: {
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
    color: "#78716C",
  },
  listenRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingRight: 16,
  },
  listenLabel: { color: "#92400E", fontSize: 14, fontWeight: "600" },
});
