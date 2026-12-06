import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Redirect, Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAnalyticsControllerGetChildStatistics } from "../src/api/child-statistics/child-statistics";
import type { FamilyMemberDto } from "../src/api/endpoints.schemas";
import { useFamilyControllerGetFamilyDetails } from "../src/api/family-management/family-management";
import { ProfileHeader } from "../src/components/profile/ProfileHeader";
import { ProfileSwitcherModal } from "../src/components/profile/ProfileSwitcherModal";
import { StatisticsCalendar } from "../src/components/statistics/StatisticsCalendar";
import { StatisticsCards } from "../src/components/statistics/StatisticsCards";
import {
  DEFAULT_FAMILY_TIME_ZONE,
  formatRange,
  localDay,
  presetRange,
  type DateRange,
  type Preset,
} from "../src/components/statistics/statistics-dates";
import { Colors } from "../src/constants/Colors";
import { useTranslation } from "../src/i18n/useTranslation";
import { useAuthStore } from "../src/store/useAuthStore";

const palette = Colors.parent;
const presets = ["week", "month", "year"] as const;

function starBalance(member: FamilyMemberDto & { starBalance?: number }) {
  return member.starBalance ?? member.stars ?? 0;
}

export default function KidStatistics() {
  const { kidId } = useLocalSearchParams<{ kidId?: string }>();
  const role = useAuthStore((state) => state.role);
  if (role === "KID") return <Redirect href="/(kid)/chores" />;
  if (role !== "PARENT") return <Redirect href="/" />;
  return <StatisticsScreen key={kidId} initialKidId={kidId} />;
}

function StatisticsScreen({ initialKidId }: { initialKidId?: string }) {
  const { t, language } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [selectedKidId, setSelectedKidId] = useState(initialKidId);
  const [preset, setPreset] = useState<Preset>("week");
  const [offset, setOffset] = useState(0);
  const [customRange, setCustomRange] = useState<DateRange | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [profilesOpen, setProfilesOpen] = useState(false);
  const [timeZone, setTimeZone] = useState(DEFAULT_FAMILY_TIME_ZONE);
  const [today, setToday] = useState(() => localDay(DEFAULT_FAMILY_TIME_ZONE));
  const family = useFamilyControllerGetFamilyDetails();
  const kids = (family.data?.members ?? []).filter(
    (member) => member.role === "KID",
  );
  const kid = selectedKidId
    ? kids.find((member) => member.id === selectedKidId)
    : kids[0];
  const range = customRange ?? presetRange(preset, offset, today);
  const report = useAnalyticsControllerGetChildStatistics(
    kid?.id ?? "",
    range,
    {
      query: { enabled: !!kid, retry: 1 },
    },
  );
  const data = report.data;

  useEffect(() => {
    if (data) {
      setTimeZone(data.timeZone);
      setToday(localDay(data.timeZone));
    }
  }, [data]);
  useEffect(() => {
    const timer = setInterval(() => setToday(localDay(timeZone)), 30_000);
    return () => clearInterval(timer);
  }, [timeZone]);

  const showError = family.isError || (!!kid && report.isError);
  const loading =
    (family.isPending || (!!kid && report.isPending)) && !showError;
  const reportToday = data?.today ?? today;
  const recorded = data?.firstRecordedDay;
  const displayFrom =
    preset === "year" && !customRange && recorded && recorded > range.from
      ? recorded
      : range.from;
  const displayRange =
    !customRange && preset === "year" && data?.to && displayFrom <= data.to
      ? { from: displayFrom, to: data.to }
      : range;
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/family-settings");
  };
  const refresh = () => {
    void family.refetch();
    if (kid) void report.refetch();
  };

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: t("statistics.title") }} />
      {kid ? (
        <ProfileHeader
          key={kid.id}
          kidId={kid.id}
          name={kid.displayName || kid.name}
          points={starBalance(kid)}
          imageUrl={kid.avatarUrl}
          onBack={goBack}
          onPressProfile={() => setProfilesOpen(true)}
        />
      ) : (
        <View style={[styles.fallbackHeader, { paddingTop: insets.top + 8 }]}>
          <IconButton
            icon="chevron-back"
            label={t("common.back")}
            onPress={goBack}
          />
          <Text accessibilityRole="header" style={styles.headerTitle}>
            {t("statistics.title")}
          </Text>
        </View>
      )}
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 20 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={family.isRefetching || report.isRefetching}
            onRefresh={refresh}
            tintColor={palette.primary}
            colors={[palette.primary]}
          />
        }
      >
        {kid && (
          <>
            <View style={styles.segments}>
              {presets.map((item) => {
                const selected = !customRange && item === preset;
                return (
                  <Pressable
                    key={item}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                    style={[styles.segment, selected && styles.segmentSelected]}
                    onPress={() => {
                      setPreset(item);
                      setOffset(0);
                      setCustomRange(null);
                    }}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        selected && styles.segmentTextSelected,
                      ]}
                    >
                      {t(`statistics.${item}`)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.dateBar}>
              <IconButton
                icon="chevron-back"
                label={t("statistics.previous")}
                disabled={!!customRange || range.from <= "0001-01-01"}
                onPress={() => setOffset(offset + 1)}
              />
              <Text style={styles.dateLabel} accessibilityLiveRegion="polite">
                {formatRange(displayRange, language, reportToday)}
              </Text>
              <IconButton
                icon="chevron-forward"
                label={t("statistics.next")}
                disabled={!!customRange || offset === 0}
                onPress={() => setOffset(offset - 1)}
              />
              <IconButton
                icon="calendar-outline"
                label={t("statistics.customRange")}
                onPress={() => setCalendarOpen(true)}
              />
            </View>
          </>
        )}
        {data && kid ? (
          <StatisticsCards
            key={`${kid.id}:${range.from}:${range.to}`}
            data={data}
          />
        ) : null}
        {loading && (
          <ActivityIndicator
            style={styles.notice}
            color={palette.primary}
            accessibilityLabel={t("common.loading")}
          />
        )}
        {showError && (
          <View style={styles.notice}>
            <Text style={styles.message}>{t("statistics.loadError")}</Text>
            <Pressable
              onPress={refresh}
              style={styles.retry}
              accessibilityRole="button"
            >
              <Text style={styles.retryText}>{t("common.retry")}</Text>
            </Pressable>
          </View>
        )}
        {!kid && !loading && !showError && (
          <View style={styles.notice}>
            <Text style={styles.message}>{t("statistics.noChild")}</Text>
            {kids.length > 0 && (
              <Pressable
                onPress={() => setProfilesOpen(true)}
                style={styles.retry}
                accessibilityRole="button"
              >
                <Text style={styles.retryText}>
                  {t("statistics.selectChild")}
                </Text>
              </Pressable>
            )}
          </View>
        )}
      </ScrollView>
      <ProfileSwitcherModal
        visible={profilesOpen}
        allowAddChild={false}
        onClose={() => setProfilesOpen(false)}
        selectedChildId={kid?.id}
        childrenList={kids.map((member) => ({
          id: member.id,
          name: member.displayName || member.name,
          imageUrl: member.avatarUrl,
          points: starBalance(member),
        }))}
        onSelectChild={(id) => {
          setSelectedKidId(id);
          setProfilesOpen(false);
        }}
      />
      {calendarOpen && (
        <StatisticsCalendar
          today={reportToday}
          range={customRange}
          focusDay={range.to < reportToday ? range.to : reportToday}
          onClose={() => setCalendarOpen(false)}
          onApply={(value) => {
            setCustomRange(value);
            setCalendarOpen(false);
          }}
        />
      )}
    </View>
  );
}

function IconButton({
  icon,
  label,
  disabled,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={styles.iconButton}
    >
      <Ionicons
        name={icon}
        size={23}
        color={disabled ? palette.border : palette.secondary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  content: {
    paddingHorizontal: 16,
    gap: 12,
    width: "100%",
    maxWidth: 720,
    alignSelf: "center",
  },
  fallbackHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  headerTitle: { color: palette.text, fontSize: 20, fontWeight: "700" },
  segments: {
    flexDirection: "row",
    borderRadius: 24,
    backgroundColor: palette.border,
    padding: 3,
  },
  segment: {
    flex: 1,
    minHeight: 44,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  segmentSelected: { backgroundColor: palette.card },
  segmentText: {
    color: palette.textMuted,
    textAlign: "center",
    fontWeight: "600",
    fontSize: 15,
  },
  segmentTextSelected: { color: palette.text, fontWeight: "700" },
  dateBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dateLabel: {
    flex: 1,
    color: palette.text,
    fontWeight: "700",
    fontSize: 16,
    textAlign: "center",
  },
  iconButton: {
    width: 44,
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
  },
  notice: {
    alignItems: "center",
    padding: 24,
    borderRadius: 18,
    backgroundColor: palette.card,
  },
  message: { color: palette.textMuted, textAlign: "center" },
  retry: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 16,
    marginTop: 4,
  },
  retryText: { color: palette.text, fontWeight: "700" },
});
