import { useTranslation } from "../../i18n/useTranslation";
import type { ReviewSource } from "../../api/chores-management/schemas";
import { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  DeviceEventEmitter,
} from "react-native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { Typography } from "../../constants/Typography";
import { useStarAnimation } from "../../providers/StarAnimationProvider";
import * as Haptics from "expo-haptics";
import { ensureUploadedUrl } from "../../api/upload";
import { Colors } from "../../constants/Colors";
import LottieView from "lottie-react-native";
import { useFocusEffect } from "expo-router";
import { SpeechButton } from "../ui/SpeechButton";
import { ChoreAiBadge } from "./ChoreAiBadge";

export interface CompactTaskCardProps {
  title: string;
  time?: string;
  isOverdue?: boolean;
  points: number;
  imageUrl?: string;
  selectable?: boolean;
  status?: string;
  reviewSource?: ReviewSource | null;
  aiReview?: boolean;
  isCompleted?: boolean;
  requireProof?: boolean;
  isVoiceOverEnabled?: boolean;
  onSelect?: (onConfirm: () => void) => void;
  onPressCheck?: () => void;
  checkAccessibilityLabel?: string;
  onPress?: () => void;
  onDelete?: () => void;
}

export function CompactTaskCard({
  title,
  time,
  isOverdue = false,
  points,
  imageUrl,
  selectable = false,
  status,
  reviewSource,
  aiReview = false,
  isCompleted = false,
  requireProof = false,
  isVoiceOverEnabled = false,
  onSelect,
  onPressCheck,
  checkAccessibilityLabel,
  onPress,
}: CompactTaskCardProps) {
  const { t, language } = useTranslation();
  const [isChecked, setIsChecked] = useState(false);
  const { animateStar } = useStarAnimation();
  const checkBtnRef = useRef<any>(null);
  const lottieRef = useRef<LottieView>(null);

  useFocusEffect(
    useCallback(() => {
      if (lottieRef.current) {
        lottieRef.current.reset();
        lottieRef.current.play();
      }
    }, []),
  );

  // Reset optimistic check state when API returns new status
  useEffect(() => {
    setIsChecked(false);
  }, [status]);

  const isDone = isChecked || isCompleted;

  // Trạng thái chờ duyệt (vàng/cam)
  // - Nếu Kid ấn check từ PENDING -> isOptimisticWaiting = true (thành vàng)
  // - Nếu Parent ấn check từ SUBMITTED -> isChecked = true, isWaiting = false (thành xanh luôn)
  const isOptimisticWaiting =
    isChecked && (status === "PENDING" || status === "REJECTED" || !status);
  const isWaiting =
    isOptimisticWaiting || (!isChecked && status === "WAITING_APPROVAL");
  const showRedoBadge = status === "REJECTED" && !isDone;
  const showWaitingBadge =
    status === "WAITING_APPROVAL" || status === "SUBMITTED";
  const showApprovedBadge = status === "APPROVED";
  const aiApproved = showApprovedBadge && reviewSource === "AI";
  const showAiBadge = aiReview || aiApproved;

  const [coordinates, setCoordinates] = useState({ x: 100, y: 100 });

  const handleLayout = () => {
    setTimeout(() => {
      checkBtnRef.current?.measure(
        (
          x: number,
          y: number,
          w: number,
          h: number,
          pageX: number,
          pageY: number,
        ) => {
          if (typeof pageX === "number" && !isNaN(pageX)) {
            setCoordinates({ x: pageX + w / 2, y: pageY + h / 2 });
          }
        },
      );
    }, 500);
  };

  const handleSelect = async () => {
    if (imageUrl) {
      await ensureUploadedUrl(imageUrl, "chores");
    }

    const triggerAnimation = () => {
      animateStar(coordinates.x, coordinates.y, points, () => {
        DeviceEventEmitter.emit("STAR_ARRIVED", points);
      });
    };

    if (onSelect) {
      onSelect(() => {
        setIsChecked(true);
        setTimeout(triggerAnimation, 50);
      });
    } else {
      setIsChecked(true);
      triggerAnimation();
    }
  };

  const finalImageUrl = imageUrl;

  return (
    <View style={styles.container}>
      {(selectable || isDone || onPressCheck) && (
        <TouchableOpacity
          ref={checkBtnRef}
          hitSlop={8}
          style={styles.checkButton}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            if (onPressCheck) onPressCheck();
            else void handleSelect();
          }}
          onLayout={handleLayout}
          disabled={
            status === "EXPIRED" || (!onPressCheck && (isDone || !onSelect))
          }
          accessibilityRole="checkbox"
          accessibilityLabel={checkAccessibilityLabel || title}
          accessibilityState={{
            checked: isDone,
            disabled: !onPressCheck && (isDone || !onSelect),
          }}
        >
          <View
            style={[
              styles.checkCircle,
              isDone && {
                backgroundColor: isWaiting
                  ? Colors.parent.secondary
                  : Colors.parent.primary,
                borderColor: isWaiting
                  ? Colors.parent.secondary
                  : Colors.parent.primary,
                borderStyle: "solid",
              },
            ]}
          >
            {isDone ? (
              <Feather name="check" size={14} color="#FFF" />
            ) : requireProof ? (
              <Ionicons name="camera" size={12} color="#94A3B8" />
            ) : null}
          </View>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={[
          styles.card,
          isDone && {
            backgroundColor: isWaiting
              ? "rgba(245, 158, 11, 0.15)"
              : "rgba(132, 204, 22, 0.25)",
            opacity: isWaiting ? 0.8 : 1, // Dùng opacity 0.8 cho chờ duyệt, 1 (bình thường) cho đã duyệt
            elevation: 0,
            shadowOpacity: 0,
          },
        ]}
        onPress={() => {
          if (onPress) {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onPress();
          }
        }}
        activeOpacity={onPress ? 0.7 : 1}
        disabled={!onPress}
      >
        <View style={[styles.iconContainer, isDone && { opacity: 0.7 }]}>
          {finalImageUrl ? (
            <Image source={{ uri: finalImageUrl }} style={styles.imageIcon} />
          ) : (
            <Feather name="star" size={24} color="#8B5CF6" />
          )}
        </View>

        <View style={styles.content}>
          {time ? (
            <View style={styles.timeRow}>
              <Feather
                name="clock"
                size={12}
                color={isOverdue ? "#EF4444" : "#94A3B8"}
              />
              <Text
                style={[
                  styles.timeText,
                  { color: isOverdue ? "#EF4444" : "#94A3B8" },
                ]}
              >
                {time}
              </Text>
            </View>
          ) : null}
          {status === "EXPIRED" && (
            <View style={styles.statusBadgeExpired}>
              <Ionicons
                name="time-outline"
                size={12}
                color={Colors.choreStatus.expired.text}
              />
              <Text style={styles.statusBadgeTextExpired}>
                {language === "vi" ? "Đã hết hạn" : "Expired"}
              </Text>
            </View>
          )}
          {(showRedoBadge ||
            showWaitingBadge ||
            showApprovedBadge ||
            showAiBadge) && (
            <View style={styles.badgesRow}>
              {showRedoBadge && (
                <View style={styles.statusBadgeRejected}>
                  <Ionicons
                    name="refresh-circle"
                    size={12}
                    color={Colors.choreStatus.rejected.text}
                  />
                  <Text style={styles.statusBadgeTextRejected}>
                    {t("chores.needsRedo")}
                  </Text>
                </View>
              )}
              {showWaitingBadge && (
                <View style={styles.statusBadgeWaiting}>
                  <Ionicons name="time-outline" size={12} color="#D97706" />
                  <Text style={styles.statusBadgeTextWaiting}>
                    {t("chores.waitingApproval")}
                  </Text>
                </View>
              )}
              {showApprovedBadge && (
                <View style={styles.statusBadgeApproved}>
                  <Ionicons name="checkmark-circle" size={12} color="#15803D" />
                  <Text style={styles.statusBadgeTextApproved}>
                    {t(
                      reviewSource === "PARENT"
                        ? "chores.parentApproved"
                        : "common.done",
                    )}
                  </Text>
                </View>
              )}
              {showAiBadge && <ChoreAiBadge approved={aiApproved} />}
            </View>
          )}
          <Text style={styles.title} numberOfLines={2}>
            {title}
          </Text>
        </View>

        {!isDone && (
          <View style={styles.pointsBadge}>
            <Text style={styles.pointsText}>{points}</Text>
            <LottieView
              ref={lottieRef}
              source={require("../../../assets/lottie/star.json")}
              autoPlay
              loop={false}
              style={{ width: 32, height: 32, transform: [{ scale: 2 }] }}
            />
          </View>
        )}
      </TouchableOpacity>

      {isVoiceOverEnabled && <SpeechButton text={title} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  checkButton: {
    minHeight: 48,
    paddingRight: 12,
    justifyContent: "center",
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#CBD5E1",
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
  },
  checkedCircle: {
    backgroundColor: Colors.parent.primary,
    borderColor: Colors.parent.primary,
    borderStyle: "solid",
  },
  card: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    elevation: 2,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    overflow: "hidden",
  },
  imageIcon: {
    width: "100%",
    height: "100%",
    borderRadius: 24,
    resizeMode: "cover",
  },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  badgesRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 4,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },
  timeText: {
    ...Typography.bodySmall,
    color: "#EF4444",
    fontWeight: "600",
  },
  title: {
    ...Typography.bodyMedium,
    color: "#0F172A",
    fontWeight: "400",
  },
  pointsBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingLeft: 8,
  },
  pointsText: {
    ...Typography.bodyLarge,
    color: "#F59E0B",
    fontWeight: "bold",
  },
  statusBadgeRejected: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.choreStatus.rejected.background,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: "flex-start",
    minHeight: 20,
    gap: 4,
  },
  statusBadgeTextRejected: {
    fontSize: 10,
    fontWeight: "700",
    color: Colors.choreStatus.rejected.text,
  },
  statusBadgeExpired: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: Colors.choreStatus.expired.background,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    minHeight: 20,
    gap: 4,
    marginBottom: 4,
  },
  statusBadgeTextExpired: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.choreStatus.expired.text,
  },
  statusBadgeWaiting: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: "flex-start",
    minHeight: 20,
    gap: 4,
  },
  statusBadgeTextWaiting: {
    fontSize: 10,
    fontWeight: "700",
    color: "#D97706",
  },
  statusBadgeApproved: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: "flex-start",
    minHeight: 20,
    gap: 4,
  },
  statusBadgeTextApproved: {
    fontSize: 10,
    fontWeight: "700",
    color: "#15803D",
  },
});
