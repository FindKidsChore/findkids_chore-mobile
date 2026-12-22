import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  DeviceEventEmitter,
  Image,
  Platform,
  StatusBar,
} from "react-native";
import { AntDesign, Ionicons } from "@expo/vector-icons";
import { Typography } from "../../constants/Typography";
import { StarBalanceModal } from "../rewards/StarBalanceModal";
import { Colors } from "../../constants/Colors";
import { useStarAnimation } from "../../providers/StarAnimationProvider";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import LottieView from "lottie-react-native";
import * as Haptics from "expo-haptics";
import { useKidPetBlock } from "../pet-streak/KidPetContext";
import { useTranslation } from "../../i18n/useTranslation";
import { useAuthStore } from "../../store/useAuthStore";
import { SessionRoleBadge } from "./SessionRoleBadge";

export interface ProfileHeaderProps {
  kidId?: string;
  name: string;
  points: number;
  imageUrl?: string;
  onPressProfile?: () => void;
  onBack?: () => void;
  theme?: {
    pillBg: string;
    textColor: string;
    iconColor: string;
  };
  style?: any;
}

export function ProfileHeader({
  kidId,
  name,
  points,
  imageUrl,
  onPressProfile,
  onBack,
  theme = { pillBg: "#F1F5F9", textColor: "#000", iconColor: "#000" },
  style,
}: ProfileHeaderProps) {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const role = useAuthStore((state) => state.role);
  const roleLabel =
    role === "PARENT"
      ? t("header.forParent")
      : role === "KID"
        ? t("header.forKid")
        : "";
  const [isStarBalanceVisible, setIsStarBalanceVisible] = useState(false);
  useKidPetBlock(isStarBalanceVisible);
  const { registerDestination } = useStarAnimation();
  const [optimisticPoints, setOptimisticPoints] = useState(points);
  const pillRef = useRef<any>(null);
  const lottieRef = useRef<LottieView>(null);

  // Lưu trữ thời điểm cộng sao gần nhất để tránh kích hoạt lặp khi TanStack Query refetch lại DB
  const lastAwardedTimestampRef = useRef<number>(0);
  const prevPointsRef = useRef<number>(points);
  const hasLoadedInitialPointsRef = useRef<boolean>(points > 0);
  const prevProfileRef = useRef(kidId ?? name);
  const slotIntervalRef = useRef<any>(null);

  const statusBarHeight =
    Platform.OS === "android" ? StatusBar.currentHeight || 24 : 0;
  const safeTop = insets.top > 0 ? insets.top : statusBarHeight;
  const paddingTop = safeTop + (Platform.OS === "android" ? 28 : 12);

  // Dọn dẹp interval của Slot Machine Effect khi component unmount
  useEffect(() => {
    return () => {
      if (slotIntervalRef.current) {
        clearInterval(slotIntervalRef.current);
      }
    };
  }, []);

  // Hiệu ứng Slot Machine Effect: Đếm nhịp số chạy từng bước (250ms/step) kèm Haptic Feedback
  const animateSlotMachine = useCallback((fromVal: number, toVal: number) => {
    if (slotIntervalRef.current) {
      clearInterval(slotIntervalRef.current);
    }

    if (fromVal === toVal) {
      setOptimisticPoints(toVal);
      return;
    }

    const totalDifference = toVal - fromVal;
    // Chia bước nhỏ (tối đa 15 bước cho các lần nhảy điểm lớn để không mất quá nhiều thời gian)
    const stepSize = Math.max(1, Math.ceil(Math.abs(totalDifference) / 15));
    let current = fromVal;

    slotIntervalRef.current = setInterval(() => {
      if (current < toVal) {
        current = Math.min(toVal, current + stepSize);
      } else if (current > toVal) {
        current = Math.max(toVal, current - stepSize);
      }

      setOptimisticPoints(current);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});

      if (current === toVal) {
        if (slotIntervalRef.current) {
          clearInterval(slotIntervalRef.current);
          slotIntervalRef.current = null;
        }
      }
    }, 250);
  }, []);

  // Xử lý sự kiện Cộng Sao (Trigger Event): Kích hoạt Ngôi sao Lottie (reset -> play 1 lần) & Slot Machine
  const triggerStarAward = useCallback(
    (fromVal: number, toVal: number) => {
      lastAwardedTimestampRef.current = Date.now();

      // 1. Đưa animation về frame đầu (reset) và phát đúng 1 lần (play) để thông báo "Sao vừa được cộng thành công"
      lottieRef.current?.reset();
      lottieRef.current?.play();

      // 2. Phát âm thanh/rung phản hồi thành công (Tactile Gamification Feedback)
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );

      // 3. Chạy hiệu ứng Slot Machine Effect cuộn số
      animateSlotMachine(fromVal, toVal);
    },
    [animateSlotMachine],
  );

  // Theo dõi prop points thay đổi (khi refetch từ DB hoặc socket sự kiện duyệt nhiệm vụ)
  useEffect(() => {
    const prevPoints = prevPointsRef.current;
    const profileKey = kidId ?? name;
    const now = Date.now();
    const timeSinceLastAward = now - lastAwardedTimestampRef.current;

    // Kiểm tra có phải chuyển đổi hồ sơ bé khác không (khi đổi bé trên ProfileSwitcherModal)
    const isProfileSwitched = profileKey !== prevProfileRef.current;

    if (isProfileSwitched) {
      if (slotIntervalRef.current) {
        clearInterval(slotIntervalRef.current);
        slotIntervalRef.current = null;
      }
      lastAwardedTimestampRef.current = 0;
      hasLoadedInitialPointsRef.current = points > 0;
      setIsStarBalanceVisible(false);
    }

    // Kiểm tra có phải lần đầu tiên tải dữ liệu điểm số từ API không (0 -> số thực tế)
    const isInitialDataLoad =
      !hasLoadedInitialPointsRef.current && prevPoints === 0;

    if (points > 0) {
      hasLoadedInitialPointsRef.current = true;
    }

    // CHỈ kích hoạt Slot Machine Effect & Ngôi sao Lottie khi:
    // 1. Điểm số tăng lên (points > prevPoints)
    // 2. KHÔNG PHẢI lần tải dữ liệu đầu tiên khi vừa vào ứng dụng (not initial load)
    // 3. KHÔNG PHẢI vừa đổi hồ sơ bé khác (not profile switch)
    // 4. KHÔNG trùng với sự kiện bay sao in-app vừa diễn ra (< 3 giây)
    if (
      points > prevPoints &&
      !isInitialDataLoad &&
      !isProfileSwitched &&
      timeSinceLastAward >= 3000
    ) {
      triggerStarAward(prevPoints, points);
    } else if (points !== prevPoints || isProfileSwitched) {
      // Khi vừa vào màn hình, chuyển bé, hoặc điểm giảm -> Cập nhật số trực tiếp KHÔNG chạy Slot Machine
      if (slotIntervalRef.current) {
        clearInterval(slotIntervalRef.current);
        slotIntervalRef.current = null;
      }
      setOptimisticPoints(points);
    }

    prevPointsRef.current = points;
    prevProfileRef.current = profileKey;
  }, [points, kidId, name, triggerStarAward]);

  // Lắng nghe sự kiện cộng sao in-app (hiệu ứng bay sao từ thẻ nhiệm vụ tới Header)
  useEffect(() => {
    const sub = DeviceEventEmitter.addListener(
      "STAR_ARRIVED",
      (amount: number) => {
        const fromVal = prevPointsRef.current;
        const toVal = fromVal + amount;
        prevPointsRef.current = toVal;
        triggerStarAward(fromVal, toVal);
      },
    );
    return () => sub.remove();
  }, [triggerStarAward]);

  return (
    <View style={[{ paddingTop, paddingBottom: 12 }, styles.header, style]}>
      {onBack && (
        <TouchableOpacity
          haptic={false}
          style={styles.back}
          accessibilityRole="button"
          accessibilityLabel={t("common.back")}
          onPress={onBack}
        >
          <Ionicons name="chevron-back" size={24} color={theme.textColor} />
        </TouchableOpacity>
      )}
      <TouchableOpacity
        haptic={false}
        style={[styles.profileBtn, onBack && styles.profileWithBack]}
        onPress={onPressProfile}
        disabled={!onPressProfile}
        accessibilityRole={onPressProfile ? "button" : undefined}
        accessibilityLabel={
          onPressProfile
            ? [roleLabel, t("profile.openAccount", { name })]
                .filter(Boolean)
                .join(". ")
            : undefined
        }
      >
        <Image
          source={{
            uri:
              imageUrl ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "Bé")}&background=FEF3C7&color=F59E0B`,
          }}
          style={styles.avatarImage}
        />
        <View style={styles.profileCopy}>
          <SessionRoleBadge />
          <View style={styles.profileNameRow}>
            <Text
              style={[
                styles.profileName,
                { color: theme.textColor },
                onBack && styles.profileTitleWithBack,
              ]}
              numberOfLines={1}
            >
              {name}
            </Text>
            {onPressProfile && (
              <AntDesign name="down" size={14} color={theme.iconColor} />
            )}
          </View>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        haptic={false}
        ref={pillRef}
        style={styles.coinPill}
        onPress={() => setIsStarBalanceVisible(true)}
        disabled={!kidId}
        accessibilityRole="button"
        accessibilityLabel={t("stars.openBalance", { name, count: points })}
        accessibilityState={{ disabled: !kidId }}
        onLayout={() => {
          const tryMeasure = (attempts = 0) => {
            pillRef.current?.measure(
              (
                x: number,
                y: number,
                w: number,
                h: number,
                pageX: number,
                pageY: number,
              ) => {
                if (typeof pageX === "number" && !isNaN(pageX) && pageX > 0) {
                  registerDestination(pageX + w - 16, pageY + h / 2);
                } else if (attempts < 5) {
                  setTimeout(() => tryMeasure(attempts + 1), 500);
                }
              },
            );
          };
          setTimeout(() => tryMeasure(0), 500);
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text style={styles.coinText}>
            {optimisticPoints > 999 ? "999+" : optimisticPoints}
          </Text>
          {/* Lottie Ngôi sao: autoPlay lần đầu mount, loop=false để dừng ở frame cuối */}
          <LottieView
            ref={lottieRef}
            source={require("../../../assets/lottie/star.json")}
            autoPlay={true}
            loop={false}
            style={{ width: 32, height: 32, transform: [{ scale: 2.5 }] }}
          />
        </View>
      </TouchableOpacity>

      {/* Truyền avatarUrl (hoặc fallback ảnh bo tròn) xuống StarBalanceModal để hiển thị đúng ảnh bé */}
      <StarBalanceModal
        visible={isStarBalanceVisible}
        onClose={() => setIsStarBalanceVisible(false)}
        kidId={kidId}
        kidName={name}
        points={points}
        avatarUrl={
          imageUrl ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "Bé")}&background=FEF3C7&color=F59E0B`
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  back: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: -10,
  },
  profileWithBack: { flex: 1, minWidth: 0, marginRight: 8 },
  profileTitleWithBack: { flexShrink: 1 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  profileBtn: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    marginRight: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  avatarImage: {
    flexShrink: 0,
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    backgroundColor: "#FFF",
  },
  profileName: {
    flexShrink: 1,
    ...Typography.bodyMedium,
    fontWeight: "bold",
    fontSize: 20,
  },
  profileCopy: { flex: 1, minWidth: 0, gap: 4 },
  profileNameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  coinPill: {
    flexShrink: 0,
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 24,
    gap: 6,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  coinText: {
    ...Typography.bodyLarge,
    color: Colors.parent.secondary,
    fontWeight: "bold",
  },
});
