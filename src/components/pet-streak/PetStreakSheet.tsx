import { useTranslation } from "../../i18n/useTranslation";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import LottieView from "lottie-react-native";
import { type ComponentProps, useRef, useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { PetStreakStatusDto } from "../../api/pet-streak/schemas";
import { Colors } from "../../constants/Colors";
import { getPetArtwork } from "./PetBubble";
import type { PetPreferences } from "./pet-preferences";

const palette = Colors.parent;
const accentSurface = `${palette.primary}24`;

type IconName = ComponentProps<typeof Ionicons>["name"];

const PET_STATES = {
  LOCKED: {
    icon: "lock-closed-outline",
    label: "pet.locked",
    description: "pet.unlockHint",
  },
  ACTIVE: {
    icon: null,
    label: null,
    description: "pet.happy",
  },
  FROZEN: {
    icon: "snow-outline",
    label: "pet.frozen",
    description: "pet.restHint",
  },
  LOST: {
    icon: "home-outline",
    label: "pet.lost",
    description: "pet.lostHint",
  },
} as const;
// Phase 2 displays a 100-day track. The API unlocks phase 3 after day 100.
const PROGRESS_GOALS = [3, 30, 100, 100] as const;
const PET_NAME_MAX_LENGTH = 24;

interface PetStreakSheetProps {
  visible: boolean;
  status?: PetStreakStatusDto;
  loading: boolean;
  loadError: boolean;
  restoring: boolean;
  restoreError: boolean;
  preferences?: Pick<PetPreferences, "hidden" | "name">;
  onClose: () => void;
  onRetry: () => void;
  onRestore: () => void;
  onOpenTasks: () => void;
  onToggleHidden: () => void;
  onRename: (name: string) => Promise<void>;
}

export function PetStreakSheet({
  visible,
  status,
  loading,
  loadError,
  restoring,
  restoreError,
  preferences,
  onClose,
  onRetry,
  onRestore,
  onOpenTasks,
  onToggleHidden,
  onRename,
}: PetStreakSheetProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const [draftName, setDraftName] = useState<string | null>(null);
  const [savingName, setSavingName] = useState(false);
  const [renameError, setRenameError] = useState(false);
  const renameInFlight = useRef(false);
  const petName = status?.name || t("pet.title");
  const close = () => {
    if (renameInFlight.current) return;
    if (draftName !== null) {
      Keyboard.dismiss();
      setDraftName(null);
      return;
    }
    onClose();
  };
  const saveName = async () => {
    if (draftName === null || renameInFlight.current) return;
    renameInFlight.current = true;
    setRenameError(false);
    setSavingName(true);
    try {
      await onRename(draftName.trim());
      Keyboard.dismiss();
      setDraftName(null);
    } catch {
      setRenameError(true);
    } finally {
      renameInFlight.current = false;
      setSavingName(false);
    }
  };
  const { width } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  // The Lottie canvas includes transparent margins around the character.
  const canvasSize = Math.min(480, width * 1.15);
  const artwork = status ? getPetArtwork(status, canvasSize) : undefined;
  const petState = status && PET_STATES[status.state];
  const isLost = status?.state === "LOST";
  const canRestore = isLost && status.restoresRemaining > 0;
  const goal = PROGRESS_GOALS[status?.phase ?? 0];
  const progressDays = Math.min(status?.bestStreak ?? 0, goal);
  const progressLabel = `${progressDays}/${goal}`;
  const isAwaitingFinalPhase = status?.phase === 2 && progressDays === goal;
  return (
    <Modal
      visible={visible}
      presentationStyle="fullScreen"
      animationType="slide"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={close}
    >
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(
              draftName === null ? "pet.close" : "pet.cancelRename",
            )}
            accessibilityState={{ disabled: savingName }}
            disabled={savingName}
            onPress={close}
            style={styles.headerButton}
          >
            <Ionicons
              name={draftName === null ? "close" : "chevron-back"}
              size={22}
              color={palette.text}
            />
          </Pressable>
          <View style={styles.headerCenter}>
            <View style={styles.titleBadge}>
              <Ionicons
                name={draftName === null ? "paw-outline" : "pencil-outline"}
                size={17}
                color={palette.text}
              />
              <Text
                accessibilityRole="header"
                numberOfLines={1}
                style={styles.title}
              >
                {draftName === null ? petName : t("pet.rename")}
              </Text>
            </View>
          </View>
          <View style={styles.headerSpacer} />
        </View>
        {draftName !== null ? (
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
            accessibilityViewIsModal
          >
            <TextInput
              accessibilityLabel={t("pet.name")}
              placeholder={t("pet.name")}
              placeholderTextColor={palette.textMuted}
              style={styles.nameInput}
              value={draftName}
              onChangeText={(name) => {
                setDraftName(name);
                setRenameError(false);
              }}
              maxLength={PET_NAME_MAX_LENGTH}
              editable={!savingName}
              autoFocus
              selectTextOnFocus
              returnKeyType="done"
              onSubmitEditing={() => void saveName()}
            />
            {renameError && (
              <Text
                accessibilityRole="alert"
                accessibilityLiveRegion="polite"
                style={styles.statusLabel}
              >
                {t("pet.nameError")}
              </Text>
            )}
            <SheetButton
              icon="checkmark"
              label={t(savingName ? "pet.saving" : "common.save")}
              accessibilityLabel={t("pet.saveName")}
              busy={savingName}
              onPress={() => void saveName()}
              primary
            />
          </ScrollView>
        ) : (
          <ScrollView
            contentContainerStyle={[
              styles.content,
              { paddingBottom: insets.bottom + 24 },
            ]}
            accessibilityViewIsModal
          >
            {loading && (
              <ActivityIndicator
                color={palette.primary}
                accessibilityLabel={t("pet.loading")}
              />
            )}
            {loadError && (
              <View style={styles.actions}>
                <Text accessibilityRole="alert" style={styles.statusLabel}>
                  {t("pet.loadError")}
                </Text>
                <SheetButton
                  icon="refresh"
                  label={t("common.reload")}
                  onPress={onRetry}
                />
              </View>
            )}
            {status && petState && (
              <LinearGradient
                colors={
                  status.state === "FROZEN"
                    ? ["#E0F2FE", palette.background]
                    : [`${palette.primary}36`, `${palette.warning}24`]
                }
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.habitat}
              >
                <View style={styles.habitatHeader}>
                  <View
                    style={styles.streak}
                    accessible
                    accessibilityLabel={t("pet.streak", {
                      count: status.currentStreak,
                    })}
                  >
                    <View style={styles.streakCaption}>
                      <Ionicons name="flame" size={22} color="#B45309" />
                      <Text style={styles.statusLabel}>{t("common.day")}</Text>
                    </View>
                    <Text style={styles.streakValue}>
                      {status.currentStreak}
                    </Text>
                  </View>
                  <View
                    accessible
                    accessibilityLabel={t("pet.best", {
                      count: status.bestStreak,
                    })}
                    style={styles.pill}
                  >
                    <Ionicons name="trophy" size={20} color="#92400E" />
                    <Text style={styles.metricValue}>{status.bestStreak}</Text>
                  </View>
                </View>
                {artwork && visible ? (
                  <View
                    accessible={!petState.icon}
                    accessibilityLabel={
                      petState.icon ? undefined : t(petState.description)
                    }
                    accessibilityRole={petState.icon ? undefined : "image"}
                    style={[
                      styles.artwork,
                      { width: artwork.width, height: artwork.height },
                    ]}
                  >
                    <LottieView
                      key={artwork.key}
                      source={artwork.source}
                      autoPlay={!reduceMotion}
                      loop={!reduceMotion}
                      resizeMode="contain"
                      style={{
                        position: "absolute",
                        width: canvasSize,
                        height: canvasSize,
                        left: artwork.canvasX,
                        top: artwork.canvasY,
                      }}
                    />
                  </View>
                ) : (
                  <View style={styles.restIcon}>
                    <Ionicons
                      name={petState.icon ?? "paw-outline"}
                      size={42}
                      color={palette.textMuted}
                    />
                  </View>
                )}
                {petState.icon && (
                  <View
                    accessible
                    accessibilityLabel={t(petState.description)}
                    style={styles.stateBadge}
                  >
                    <Ionicons
                      name={petState.icon}
                      size={20}
                      color={palette.text}
                    />
                    <Text style={styles.statusLabel}>{t(petState.label)}</Text>
                  </View>
                )}
                {status.state === "LOCKED" && (
                  <Text style={styles.statusDescription}>
                    {t("pet.unlockHint")}
                  </Text>
                )}
                <View
                  style={styles.track}
                  accessible
                  accessibilityRole="progressbar"
                  accessibilityLabel={t(
                    isAwaitingFinalPhase ? "pet.progressFinal" : "pet.progress",
                  )}
                  accessibilityValue={{
                    min: 0,
                    max: goal,
                    now: progressDays,
                    text: progressLabel,
                  }}
                >
                  <View
                    style={[
                      styles.progress,
                      { width: `${(progressDays / goal) * 100}%` },
                    ]}
                  />
                  <Text style={styles.progressLabel}>{progressLabel}</Text>
                </View>
                {isAwaitingFinalPhase && (
                  <View
                    accessibilityElementsHidden
                    importantForAccessibility="no-hide-descendants"
                    style={styles.stateBadge}
                  >
                    <Ionicons
                      name="lock-open-outline"
                      size={18}
                      color={palette.text}
                    />
                    <Text style={styles.statusLabel}>{t("pet.day101")}</Text>
                  </View>
                )}
              </LinearGradient>
            )}
            <View style={styles.actions}>
              {isLost && (
                <View
                  accessible
                  accessibilityLabel={t("pet.restoreCount", {
                    count: status.restoresRemaining,
                  })}
                  style={styles.stateBadge}
                >
                  <Ionicons name="heart" size={20} color={palette.danger} />
                  <Text style={styles.statusLabel}>
                    {t("pet.restoreRemaining", {
                      count: status.restoresRemaining,
                    })}
                  </Text>
                </View>
              )}
              {canRestore && (
                <SheetButton
                  icon="heart-outline"
                  label={restoring ? t("pet.restoring") : t("pet.bringBack")}
                  accessibilityLabel={t(
                    restoring ? "pet.restoringFull" : "pet.restoreFull",
                  )}
                  busy={restoring}
                  onPress={onRestore}
                  primary
                />
              )}
              {restoreError && (
                <Text
                  accessibilityRole="alert"
                  accessibilityLiveRegion="polite"
                  style={styles.statusLabel}
                >
                  {t("pet.restoreError")}
                </Text>
              )}
              <SheetButton
                icon="list-outline"
                label={t("chores.title")}
                accessibilityLabel={t("pet.openTasks")}
                onPress={onOpenTasks}
                primary={!canRestore}
              />
              <SheetButton
                icon="pencil-outline"
                label={t("pet.rename")}
                accessibilityLabel={t("pet.renamePet")}
                disabled={!status || !preferences || restoring}
                onPress={() => {
                  setRenameError(false);
                  setDraftName(status?.name ?? preferences?.name ?? "");
                }}
              />
              {status && status.state !== "LOCKED" && status.phase > 0 && (
                <SheetButton
                  icon={preferences?.hidden ? "eye-outline" : "eye-off-outline"}
                  label={preferences?.hidden ? t("pet.show") : t("pet.hide")}
                  disabled={!preferences}
                  onPress={onToggleHidden}
                />
              )}
            </View>
          </ScrollView>
        )}
      </View>
    </Modal>
  );
}

function SheetButton({
  icon,
  label,
  accessibilityLabel = label,
  busy = false,
  disabled = false,
  onPress,
  primary,
}: {
  icon: IconName;
  label: string;
  accessibilityLabel?: string;
  busy?: boolean;
  disabled?: boolean;
  onPress: () => void;
  primary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={[
        styles.button,
        primary && styles.primaryButton,
        (disabled || busy) && styles.disabledButton,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={palette.text} />
      ) : (
        <Ionicons name={icon} size={24} color={palette.text} />
      )}
      <Text style={styles.buttonLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  headerButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: accentSurface,
    alignItems: "center",
    justifyContent: "center",
  },
  headerCenter: { flex: 1, minWidth: 0, alignItems: "center" },
  headerSpacer: { width: 48 },
  titleBadge: {
    maxWidth: "100%",
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: 24,
    backgroundColor: accentSurface,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  content: { paddingHorizontal: 16, gap: 14 },
  title: {
    color: palette.text,
    fontSize: 17,
    fontWeight: "800",
    flexShrink: 1,
  },
  habitat: {
    borderRadius: 30,
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 20,
    gap: 10,
  },
  habitatHeader: {
    alignSelf: "stretch",
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  streak: { flexShrink: 1 },
  streakCaption: { flexDirection: "row", alignItems: "center", gap: 4 },
  streakValue: {
    color: palette.text,
    fontSize: 56,
    fontWeight: "900",
    fontVariant: ["tabular-nums"],
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: palette.card,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
  },
  metricValue: {
    color: palette.text,
    fontSize: 20,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  artwork: { overflow: "hidden", marginVertical: 4 },
  restIcon: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: palette.card,
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 4,
  },
  stateBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    alignSelf: "center",
  },
  statusLabel: { color: palette.text, fontSize: 15, fontWeight: "700" },
  statusDescription: {
    color: palette.textMuted,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
  },
  actions: { gap: 12 },
  nameInput: {
    minHeight: 56,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 18,
    backgroundColor: palette.card,
    color: palette.text,
    fontSize: 20,
    fontWeight: "700",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  track: {
    maxWidth: 320,
    width: "86%",
    minHeight: 36,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 6,
    backgroundColor: palette.card,
    borderWidth: 2,
    borderColor: palette.card,
    borderRadius: 20,
    overflow: "hidden",
  },
  progress: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    backgroundColor: `${palette.primary}AA`,
    borderRadius: 20,
  },
  progressLabel: {
    color: palette.text,
    fontWeight: "800",
    fontSize: 18,
    fontVariant: ["tabular-nums"],
    paddingVertical: 4,
  },
  button: {
    minHeight: 56,
    borderRadius: 18,
    backgroundColor: accentSurface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  buttonLabel: {
    color: palette.text,
    fontSize: 18,
    fontWeight: "800",
    flexShrink: 1,
  },
  primaryButton: { backgroundColor: palette.primary },
  disabledButton: { opacity: 0.6 },
});
