import { useMemo, useState, type PropsWithChildren } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { ChildStatisticsDto } from "../../api/child-statistics/schemas";
import { Colors } from "../../constants/Colors";
import { useTranslation } from "../../i18n/useTranslation";
import { completionRate, formatRange } from "./statistics-dates";
import { groupStatisticsTasks } from "./statistics-tasks";
import { groupStatisticsRewards } from "./statistics-rewards";

const palette = Colors.parent;

export function StatisticsCards({ data }: { data: ChildStatisticsDto }) {
  const { t, language } = useTranslation();
  const [selectedDay, setSelectedDay] = useState<number>();
  const [showAllTasks, setShowAllTasks] = useState(false);
  const [showAllRewards, setShowAllRewards] = useState(false);
  const { summary, weekdays, tasks, stars, firstRecordedDay } = data;
  const taskGroups = useMemo(
    () => groupStatisticsTasks(tasks, language),
    [tasks, language],
  );
  const visibleTasks = showAllTasks ? taskGroups : taskGroups.slice(0, 5);
  const rewardGroups = useMemo(
    () => groupStatisticsRewards(stars.rewards, language),
    [stars.rewards, language],
  );
  const visibleRewards = showAllRewards
    ? rewardGroups
    : rewardGroups.slice(0, 5);
  const percent = new Intl.NumberFormat(language, { style: "percent" });
  const number = new Intl.NumberFormat(language);
  const signed = new Intl.NumberFormat(language, { signDisplay: "always" });
  const ratio = completionRate(summary.completed, summary.total);
  const dayShort = new Intl.DateTimeFormat(language, {
    weekday: "short",
    timeZone: "UTC",
  });
  const dayLong = new Intl.DateTimeFormat(language, {
    weekday: "long",
    timeZone: "UTC",
  });
  const dayDate = (day: number) => new Date(Date.UTC(2026, 0, 4 + day));
  const todayLabel = summary.today
    ? t("statistics.today", { ...summary.today })
    : null;
  const notes = [
    t("statistics.missed", { count: summary.missed }),
    todayLabel,
    summary.waitingApproval
      ? t("statistics.waiting", { count: summary.waitingApproval })
      : null,
  ].filter(Boolean);
  const weekdayText = (day: (typeof weekdays)[number]) =>
    t("statistics.weekdayDetails", {
      day: dayLong.format(dayDate(day.weekday)),
      completed: day.completed,
      total: day.total,
    });
  const selected = weekdays.find((day) => day.weekday === selectedDay);
  const hasMovements = !!(stars.earned || stars.spent || stars.other.length);

  return (
    <>
      <Card title={t("statistics.tasks")}>
        <View style={styles.summaryLine}>
          <Text
            style={[
              styles.summaryPercent,
              ratio === null
                ? styles.muted
                : ratio === 0
                  ? styles.danger
                  : styles.positive,
            ]}
          >
            {ratio === null ? "—" : percent.format(ratio)}
          </Text>
          <Text style={styles.summaryCount}>
            {t("statistics.completed", {
              completed: summary.completed,
              total: summary.total,
            })}
          </Text>
        </View>
        <Text style={styles.bodyMuted}>{notes.join(" · ")}</Text>
        {firstRecordedDay && firstRecordedDay > data.from && (
          <Text style={styles.bodyMuted}>
            {t("statistics.recordedFrom", {
              date: formatRange(
                { from: firstRecordedDay, to: firstRecordedDay },
                language,
                data.today,
              ),
            })}
          </Text>
        )}
      </Card>

      <Card title={t("statistics.weekdays")}>
        <View style={styles.chart}>
          {weekdays.map((day) => {
            const rate = completionRate(day.completed, day.total);
            return (
              <Pressable
                key={day.weekday}
                style={[
                  styles.column,
                  selectedDay === day.weekday && styles.selectedColumn,
                ]}
                accessibilityRole="button"
                accessibilityLabel={weekdayText(day)}
                accessibilityState={{ selected: selectedDay === day.weekday }}
                onPress={() =>
                  setSelectedDay(
                    day.weekday === selectedDay ? undefined : day.weekday,
                  )
                }
              >
                <View style={styles.columnPlot}>
                  <View
                    style={[
                      styles.columnBar,
                      {
                        height: rate ? `${rate * 100}%` : 4,
                        backgroundColor: !day.total
                          ? palette.border
                          : !rate
                            ? "#D9EAB5"
                            : palette.primary,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.dayLabel} numberOfLines={1}>
                  {dayShort.format(dayDate(day.weekday))}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {selected && (
          <Text style={styles.chartSelection} accessibilityLiveRegion="polite">
            {weekdayText(selected)}
          </Text>
        )}
      </Card>

      <Card
        title={`${t("statistics.byTask")} · ${number.format(taskGroups.length)}`}
      >
        {taskGroups.length ? (
          visibleTasks.map((task, index) => {
            const rate = completionRate(task.completed, task.total) ?? 0;
            return (
              <View
                key={task.key}
                style={[
                  styles.task,
                  index === visibleTasks.length - 1 && styles.lastTask,
                ]}
                accessible
                accessibilityLabel={`${task.title}, ${t("statistics.taskOccurrences", { completed: task.completed, total: task.total })}, ${percent.format(rate)}`}
              >
                <View style={styles.taskIcon}>
                  {task.imageUrl ? (
                    <Image
                      style={styles.taskImage}
                      source={{ uri: task.imageUrl }}
                    />
                  ) : (
                    <Ionicons
                      name="checkmark-circle-outline"
                      color={palette.secondary}
                      size={23}
                    />
                  )}
                </View>
                <View style={styles.taskCopy}>
                  <Text style={styles.taskTitle} numberOfLines={2}>
                    {task.title}
                  </Text>
                  <Text style={styles.taskCount}>
                    {t("statistics.taskOccurrences", {
                      completed: task.completed,
                      total: task.total,
                    })}
                  </Text>
                  <View style={styles.track}>
                    <View style={[styles.fill, { width: `${rate * 100}%` }]} />
                  </View>
                </View>
                <Text
                  style={[
                    styles.taskPercent,
                    rate === 0 ? styles.muted : styles.positive,
                  ]}
                >
                  {percent.format(rate)}
                </Text>
              </View>
            );
          })
        ) : (
          <Text style={styles.bodyMuted}>{t("statistics.noTasks")}</Text>
        )}
        {taskGroups.length > 5 && (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ expanded: showAllTasks }}
            onPress={() => setShowAllTasks((expanded) => !expanded)}
            style={styles.taskToggle}
            android_ripple={{ color: "#D9EAB5" }}
          >
            <Text style={styles.taskToggleText}>
              {showAllTasks
                ? t("statistics.showFewerTasks")
                : t("statistics.showAllTasks", { count: taskGroups.length })}
            </Text>
            <Ionicons
              name={showAllTasks ? "chevron-up" : "chevron-down"}
              size={16}
              color="#3F6212"
            />
          </Pressable>
        )}
      </Card>

      <Card title={t("statistics.stars")}>
        {hasMovements ? (
          <>
            <StarRow
              label={t("statistics.earned")}
              value={signed.format(stars.earned)}
              tone="positive"
            />
            <StarRow
              label={t("statistics.spent")}
              value={
                stars.spent ? signed.format(-stars.spent) : number.format(0)
              }
              tone="warning"
            />
            {stars.other.map((entry) => (
              <StarRow
                key={entry.type}
                label={t(
                  entry.type === "PENALTY"
                    ? "statistics.penalty"
                    : "statistics.transfer",
                )}
                value={signed.format(entry.amount)}
                tone={entry.amount < 0 ? "warning" : "positive"}
              />
            ))}
            {rewardGroups.length > 0 && (
              <View style={styles.rewards}>
                <Text style={styles.cardTitle}>{t("statistics.spentOn")}</Text>
                {visibleRewards.map((reward) => (
                  <StarRow
                    key={reward.key}
                    label={reward.name ?? t("statistics.unknownReward")}
                    subtitle={t("statistics.rewardSpentInPeriod")}
                    value={number.format(reward.amount)}
                    tone="muted"
                    showStar
                  />
                ))}
                {rewardGroups.length > 5 && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: showAllRewards }}
                    onPress={() => setShowAllRewards((expanded) => !expanded)}
                    style={styles.taskToggle}
                    android_ripple={{ color: "#D9EAB5" }}
                  >
                    <Text style={styles.taskToggleText}>
                      {showAllRewards
                        ? t("statistics.showFewerRewards")
                        : t("statistics.showAllRewards", {
                            count: rewardGroups.length,
                          })}
                    </Text>
                    <Ionicons
                      name={showAllRewards ? "chevron-up" : "chevron-down"}
                      size={16}
                      color="#3F6212"
                    />
                  </Pressable>
                )}
              </View>
            )}
          </>
        ) : (
          <Text style={styles.bodyMuted}>{t("statistics.noStars")}</Text>
        )}
      </Card>
    </>
  );
}

function Card({ title, children }: PropsWithChildren<{ title: string }>) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle} accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

function StarRow({
  label,
  value,
  tone,
  showStar,
  subtitle,
}: {
  label: string;
  value: string;
  tone: "positive" | "warning" | "muted";
  showStar?: boolean;
  subtitle?: string;
}) {
  return (
    <View style={[styles.starRow, subtitle && styles.rewardRow]}>
      <View style={styles.starDescription}>
        <Text style={styles.starLabel}>{label}</Text>
        {subtitle && <Text style={styles.rewardCaption}>{subtitle}</Text>}
      </View>
      <Text style={[styles.starValue, styles[tone]]}>{value}</Text>
      {showStar && <Ionicons name="star" color={palette.warning} size={15} />}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.card,
    borderRadius: 18,
    padding: 16,
    gap: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.border,
  },
  cardTitle: { color: palette.textMuted, fontSize: 15, fontWeight: "600" },
  summaryLine: {
    flexDirection: "row",
    alignItems: "baseline",
    flexWrap: "wrap",
    columnGap: 10,
  },
  summaryPercent: {
    fontSize: 40,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  summaryCount: { color: palette.text, fontSize: 16, flexShrink: 1 },
  bodyMuted: { color: palette.textMuted, fontSize: 14 },
  muted: { color: palette.textMuted },
  danger: { color: "#B91C1C" },
  positive: { color: "#3F6212" },
  warning: { color: "#A64B08" },
  chart: { flexDirection: "row", marginHorizontal: -5 },
  column: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 4,
    paddingTop: 8,
    paddingBottom: 5,
    borderRadius: 8,
    gap: 6,
  },
  selectedColumn: { backgroundColor: palette.background },
  columnPlot: { height: 92, justifyContent: "flex-end" },
  columnBar: { borderRadius: 4, width: "100%" },
  dayLabel: { color: palette.textMuted, fontSize: 12, textAlign: "center" },
  chartSelection: { color: palette.text, fontSize: 14, textAlign: "center" },
  task: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 76,
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: palette.border,
  },
  lastTask: { borderBottomWidth: 0 },
  taskCopy: { flex: 1, minWidth: 0, gap: 6 },
  taskIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: palette.background,
    justifyContent: "center",
    alignItems: "center",
  },
  taskImage: { width: 29, height: 29, borderRadius: 6 },
  taskTitle: {
    color: palette.text,
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "600",
  },
  taskCount: { color: palette.textMuted, fontSize: 12, lineHeight: 18 },
  track: {
    height: 6,
    borderRadius: 4,
    backgroundColor: palette.border,
    overflow: "hidden",
  },
  fill: { height: "100%", backgroundColor: palette.primary, borderRadius: 4 },
  taskPercent: {
    fontSize: 14,
    fontWeight: "600",
    minWidth: 44,
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  taskToggle: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: "#F0F9E8",
  },
  taskToggleText: { color: "#3F6212", fontSize: 14, fontWeight: "600" },
  starRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  starDescription: { flex: 1, minWidth: 0, gap: 4 },
  starLabel: { color: palette.text, fontSize: 15 },
  rewardRow: { minHeight: 56, paddingVertical: 8 },
  rewardCaption: { color: palette.textMuted, fontSize: 12, lineHeight: 18 },
  starValue: { fontSize: 15, fontWeight: "700", fontVariant: ["tabular-nums"] },
  rewards: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: palette.border,
    marginTop: 4,
    paddingTop: 12,
    gap: 10,
  },
});
