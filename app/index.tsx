import { useTranslation } from "../src/i18n/useTranslation";
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  StyleSheet,
  Text,
  useWindowDimensions,
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Typography } from "../src/constants/Typography";
import { PrimaryButton } from "../src/components/ui/PrimaryButton";
import { Ionicons } from "@expo/vector-icons";

export default function WelcomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [activeIndex, setActiveIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      let currentIdx = activeIndex;

      if (currentIdx === 3) {
        scrollViewRef.current?.scrollTo({ x: 0, animated: false });
        currentIdx = 0;
      }

      const nextIndex = currentIdx + 1;
      scrollViewRef.current?.scrollTo({ x: nextIndex * width, animated: true });

      if (nextIndex === 3) {
        setTimeout(() => {
          scrollViewRef.current?.scrollTo({ x: 0, animated: false });
          setActiveIndex(0);
        }, 500);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [activeIndex, width]);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const index = event.nativeEvent.contentOffset.x / slideSize;
    const roundIndex = Math.round(index);
    if (roundIndex !== activeIndex) {
      setActiveIndex(roundIndex);
    }
  };

  const baseSlides = [
    <Slide1 key="1" width={width} />,
    <Slide2 key="2" width={width} />,
    <Slide3 key="3" width={width} />,
  ];
  const slides = [...baseSlides, <Slide1 key="clone" width={width} />];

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
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={onScroll}
          scrollEventThrottle={16}
          style={styles.scrollView}
        >
          {slides}
        </ScrollView>

        <View style={styles.pagination}>
          {baseSlides.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                activeIndex % baseSlides.length === i
                  ? styles.dotActive
                  : styles.dotInactive,
              ]}
            />
          ))}
        </View>

        <View
          style={[
            styles.bottomBar,
            { paddingBottom: Math.max(insets.bottom + 32, 40) },
          ]}
        >
          <PrimaryButton
            title={t("welcome.parent")}
            onPress={() => router.push("/(auth)/login")}
            style={styles.btnParent}
            textStyle={styles.btnParentText}
          />
          <PrimaryButton
            title={t("welcome.kid")}
            onPress={() => router.push("/(auth)/join")}
            style={styles.btnKid}
            textStyle={styles.btnKidText}
          />
        </View>
      </SafeAreaView>
    </View>
  );
}

const Slide1 = ({ width }: { width: number }) => {
  const { t } = useTranslation();
  return (
    <View style={[styles.slide, { width }]}>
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
    </View>
  );
};

const Slide2 = ({ width }: { width: number }) => {
  const { t } = useTranslation();
  return (
    <View style={[styles.slide, { width }]}>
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
    </View>
  );
};

const Slide3 = ({ width }: { width: number }) => {
  const { t } = useTranslation();
  return (
    <View style={[styles.slide, { width }]}>
      <Text style={styles.title}>{t("welcome.rewardFocus")}</Text>
      <View style={[styles.slideContent, styles.grid]}>
        <SquareCard icon="📺" title={t("welcome.watchFilm")} reward="2" />
        <SquareCard icon="🧸" title={t("welcome.buyToy")} reward="10" />
        <SquareCard icon="🎢" title={t("welcome.playground")} reward="5" />
        <SquareCard icon="🍽️" title={t("welcome.specialDinner")} reward="2" />
        <SquareCard icon="💵" title={t("welcome.money")} reward="20" />
      </View>
    </View>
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
  slide: { flex: 1, padding: 20, paddingTop: 20 },
  title: {
    ...Typography.h1,
    fontWeight: "900",
    color: "#000",
    textAlign: "center",
    marginBottom: 24,
    fontSize: 30,
    lineHeight: 40,
  },
  slideContent: { flex: 1, alignItems: "center", width: "100%" },
  familyGraphic: { marginBottom: 20 },

  // Pagination
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 30,
    gap: 8,
  },
  dot: { width: 16, height: 6, borderRadius: 3 },
  dotActive: { backgroundColor: "#8DC63F", width: 24 },
  dotInactive: { backgroundColor: "#B0BEC5", opacity: 0.5 },

  // Bottom Bar
  bottomBar: {
    backgroundColor: "#F8FAFC",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    paddingBottom: 40,
    flexDirection: "row",
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 20,
  },
  btnParent: {
    flex: 1,
    backgroundColor: "#8DC63F",
    paddingVertical: 18,
    borderRadius: 16,
  },
  btnParentText: { color: "#FFF", fontWeight: "600" },
  btnKid: {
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
  cardLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
  iconBox: {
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
  cardTitle: { ...Typography.bodyMedium, color: "#000", fontWeight: "bold" },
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
  profileTask: { ...Typography.bodySmall, color: "#94A3B8", marginTop: 4 },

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
    height: 36,
    fontWeight: "bold",
    color: "#334155",
  },
});
