import { useTranslation } from "../src/i18n/useTranslation";
import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  Text,
  useWindowDimensions,
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent,
  Pressable,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Typography } from "../src/constants/Typography";
import { PrimaryButton } from "../src/components/ui/PrimaryButton";
import { Ionicons } from "@expo/vector-icons";

export default function WelcomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const pageWidth = Math.max(1, width - insets.left - insets.right);
  const [isFocused, setIsFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const scrollViewRef = useRef<ScrollView>(null);

  useFocusEffect(
    useCallback(() => {
      setIsFocused(true);
      return () => setIsFocused(false);
    }, []),
  );

  useEffect(() => {
    setActiveIndex(0);
  }, [pageWidth]);

  useEffect(() => {
    if (!isFocused || !autoPlay) return;
    const timeout = setTimeout(() => {
      const nextIndex = (activeIndex + 1) % 3;
      scrollViewRef.current?.scrollTo({
        x: nextIndex * pageWidth,
        animated: nextIndex !== 0,
      });
    }, 6000);
    return () => clearTimeout(timeout);
  }, [activeIndex, pageWidth, isFocused, autoPlay]);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const index = event.nativeEvent.contentOffset.x / slideSize;
    const roundIndex = Math.max(0, Math.min(2, Math.round(index)));
    if (roundIndex !== activeIndex) {
      setActiveIndex(roundIndex);
    }
  };

  const baseSlides = [
    <Slide1 key="1" width={pageWidth} />,
    <Slide2 key="2" width={pageWidth} />,
    <Slide3 key="3" width={pageWidth} />,
  ];

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={["#FFFBEB", "#FEF08A", "#D9F99D", "#BEF264"]} // Trộn màu Amber (Secondary) & Lime Green (Primary)
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        // colors={['#FBBF24', '#FDE047', '#D9F99D', '#84CC16']} // Secondary (Amber Gold - góc trên trái) -> Primary (Lime Green - góc dưới phải)
        // start={{ x: 0, y: 0 }}
        // end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <ScrollView
          // NativeWind's wrapper drops refs on React Native's function ScrollView.
          // This view uses StyleSheet only; keep its native ref for paging.
          cssInterop={false}
          key={pageWidth}
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          onScrollBeginDrag={() => setAutoPlay(false)}
          scrollEventThrottle={16}
          style={styles.scrollView}
        >
          {baseSlides}
        </ScrollView>

        <View style={styles.pagination}>
          {baseSlides.map((_, i) => (
            <Pressable
              key={i}
              style={styles.dotButton}
              accessibilityRole="button"
              accessibilityLabel={t("welcome.slide", {
                index: i + 1,
                count: baseSlides.length,
              })}
              accessibilityState={{ selected: activeIndex === i }}
              onPress={() => {
                setAutoPlay(false);
                scrollViewRef.current?.scrollTo({
                  x: i * pageWidth,
                  animated: true,
                });
              }}
            >
              <View
                style={[
                  styles.dot,
                  activeIndex === i ? styles.dotActive : styles.dotInactive,
                ]}
              />
            </Pressable>
          ))}
        </View>

        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom + 16, 24) },
          ]}
        >
          <PrimaryButton
            haptic={false}
            title={t("welcome.parent")}
            onPress={() => router.push("/(auth)/login")}
            style={styles.btnParent}
            textStyle={styles.btnParentText}
            accessibilityRole="button"
          />
          <PrimaryButton
            haptic={false}
            title={t("welcome.kid")}
            onPress={() => router.push("/(auth)/join")}
            style={styles.btnKid}
            textStyle={styles.btnKidText}
            accessibilityRole="button"
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const Slide1 = ({ width }: { width: number }) => {
  const { t } = useTranslation();
  return (
    <ScrollView
      style={{ width }}
      contentContainerStyle={styles.slide}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
    >
      <Text style={styles.title}>
        {t("welcome.smallTasks")}
        {"\n"}
        {t("welcome.bigHabits")}
      </Text>
      <View style={styles.slideContent}>
        <Card icon="🧸" title={t("welcome.putToysAway")} reward="2" />
        <Card icon="👕" title={t("welcome.foldClothes")} reward="1" />
        <Card icon="🧺" title={t("welcome.doLaundry")} completed />
      </View>
    </ScrollView>
  );
};

const Slide2 = ({ width }: { width: number }) => {
  const { t } = useTranslation();
  return (
    <ScrollView
      style={{ width }}
      contentContainerStyle={styles.slide}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
    >
      <Text style={styles.title}>{t("welcome.familyFocus")}</Text>
      <View style={styles.slideContent}>
        <View style={styles.familyGraphic}>
          <Text style={{ fontSize: 80, textAlign: "center" }}>👨‍👩‍👧‍👦</Text>
        </View>
        <ProfileCard
          name="Nika"
          taskCount={t("welcome.dueToday", { count: 2 })}
          stars="3"
          avatar="👧"
        />
        <ProfileCard
          name="Mark"
          taskCount={t("welcome.dueToday", { count: 3 })}
          stars="10"
          avatar="👦"
        />
      </View>
    </ScrollView>
  );
};

const Slide3 = ({ width }: { width: number }) => {
  const { t } = useTranslation();
  return (
    <ScrollView
      style={{ width }}
      contentContainerStyle={styles.slide}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
    >
      <Text style={styles.title}>{t("welcome.rewardFocus")}</Text>
      <View style={[styles.slideContent, styles.grid]}>
        <SquareCard icon="📺" title={t("welcome.watchFilm")} reward="2" />
        <SquareCard icon="🧸" title={t("welcome.buyToy")} reward="10" />
        <SquareCard icon="🎢" title={t("welcome.playground")} reward="5" />
        <SquareCard icon="🍽️" title={t("welcome.specialDinner")} reward="2" />
        <SquareCard icon="💵" title={t("welcome.money")} reward="20" />
      </View>
    </ScrollView>
  );
};

// UI Components
const Card = ({ icon, title, reward, completed }: any) => (
  <View style={styles.cardRow}>
    {completed ? (
      <View
        style={[
          styles.checkCircle,
          { backgroundColor: "#8DC63F", borderWidth: 0 },
        ]}
      >
        <Text style={{ color: "#FFF", fontWeight: "bold" }}>✓</Text>
      </View>
    ) : (
      <View style={styles.checkCircle} />
    )}
    <View style={[styles.card, completed && { backgroundColor: "#C8E6C9" }]}>
      <View style={styles.cardLeft}>
        <View style={styles.iconBox}>
          <Text style={styles.icon}>{icon}</Text>
        </View>
        <Text style={styles.cardTitle}>{title}</Text>
      </View>
      {reward && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text style={styles.rewardText}>{reward}</Text>
          <Ionicons name="star" size={24} color="#F59E0B" />
        </View>
      )}
    </View>
  </View>
);

const ProfileCard = ({ name, taskCount, stars, avatar }: any) => (
  <View style={styles.profileCard}>
    <View style={styles.profileAvatar}>
      <Text style={styles.icon}>{avatar}</Text>
    </View>
    <View style={styles.profileInfo}>
      <Text style={styles.profileName}>{name}</Text>
      <Text style={styles.profileTask}>{taskCount}</Text>
    </View>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <Text style={styles.rewardText}>{stars}</Text>
      <Ionicons name="star" size={24} color="#F59E0B" />
    </View>
  </View>
);

const SquareCard = ({ icon, title, reward }: any) => (
  <View style={styles.squareCard}>
    <Text style={styles.squareIcon}>{icon}</Text>
    <Text style={styles.squareTitle}>{title}</Text>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <Text style={styles.rewardText}>{reward}</Text>
      <Ionicons name="star" size={24} color="#F59E0B" />
    </View>
  </View>
);

const styles = StyleSheet.create({
  root: { flex: 1 },
  safeArea: { flex: 1 },
  scrollView: { flex: 1 },
  slide: {
    flexGrow: 1,
    padding: 20,
    paddingVertical: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    width: "100%",
    maxWidth: 480,
    ...Typography.h1,
    fontWeight: "900",
    color: "#000",
    textAlign: "center",
    marginBottom: 24,
    fontSize: 30,
    lineHeight: 40,
  },
  slideContent: { alignItems: "center", width: "100%", maxWidth: 480 },
  familyGraphic: { marginBottom: 20 },

  // Pagination
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 8,
    paddingVertical: 8,
  },
  dotButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: { width: 16, height: 6, borderRadius: 3 },
  dotActive: { backgroundColor: "#8DC63F", width: 24 },
  dotInactive: { backgroundColor: "#B0BEC5", opacity: 0.5 },

  // Bottom Bar
  bottomBar: {
    backgroundColor: "#F8FAFC",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 20,
    paddingBottom: 40,
    flexDirection: "row",
    gap: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 20,
  },
  btnParent: {
    minHeight: 56,
    paddingHorizontal: 12,
    flex: 1,
    backgroundColor: "#8DC63F",
    paddingVertical: 18,
    borderRadius: 16,
  },
  btnParentText: { color: "#1A2E05", fontWeight: "700" },
  btnKid: {
    minHeight: 56,
    paddingHorizontal: 12,
    flex: 1,
    backgroundColor: "#D9E88B",
    paddingVertical: 18,
    borderRadius: 16,
  },
  btnKidText: { color: "#1A1A2E", fontWeight: "600" },

  // Row Card
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    width: "100%",
  },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#FFF",
    marginRight: 12,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  card: {
    flex: 1,
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  cardLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    minWidth: 0,
    marginRight: 12,
  },
  iconBox: {
    flexShrink: 0,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  icon: { fontSize: 24 },
  cardTitle: {
    ...Typography.bodyMedium,
    color: "#000",
    fontWeight: "bold",
    flexShrink: 1,
  },
  rewardText: { ...Typography.h2, color: "#F59E0B" },

  // Profile Card
  profileCard: {
    width: "100%",
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  profileAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#FFF",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },
  profileInfo: { flex: 1 },
  profileName: { ...Typography.h3, fontWeight: "bold", color: "#000" },
  profileTask: { ...Typography.bodySmall, color: "#64748B", marginTop: 4 },

  // Square Card Grid
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 10,
  },
  squareCard: {
    width: "46%",
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  squareIcon: { fontSize: 32, marginBottom: 8 },
  squareTitle: {
    ...Typography.bodySmall,
    textAlign: "center",
    marginBottom: 6,
    minHeight: 36,
    fontWeight: "bold",
    color: "#334155",
  },
});
