import { useTranslation } from "../../i18n/useTranslation";
import { useRef, useState } from "react";
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Typography } from "../../constants/Typography";
import { useLogout } from "../../hooks/useAuthQueries";
import { useAuthStore } from "../../store/useAuthStore";
import { LoadingOverlay } from "../ui/LoadingOverlay";
import { ProfileHeader } from "./ProfileHeader";
import { useKidPetBlock } from "../pet-streak/KidPetContext";
import { ACHIEVEMENT_ARTWORK } from "../../constants/Achievements";

interface KidProfileHeaderProps {
  kidId?: string;
  name: string;
  points: number;
  imageUrl?: string;
  style?: object;
}

export function KidProfileHeader({
  kidId,
  name,
  points,
  imageUrl,
  style,
}: KidProfileHeaderProps) {
  const { t, language } = useTranslation();
  const vi = language === "vi";
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const { mutate: logoutApi, isPending: isLoggingOut } = useLogout();
  const [accountVisible, setAccountVisible] = useState(false);
  useKidPetBlock(accountVisible || isLoggingOut);
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const logoutStartedRef = useRef(false);
  const achievementsPending = useRef(false);
  const avatarUrl =
    imageUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "Bé")}&background=FEF3C7&color=F59E0B`;

  const closeAccount = () => {
    if (isLoggingOut) return;
    setAccountVisible(false);
    setConfirmingLogout(false);
  };

  const openAchievements = () => {
    if (achievementsPending.current || isLoggingOut) return;
    setAccountVisible(false);
    setConfirmingLogout(false);
    if (Platform.OS === "ios") achievementsPending.current = true;
    else router.push("/kid-achievements");
  };

  const confirmLogout = () => {
    if (logoutStartedRef.current) return;
    logoutStartedRef.current = true;
    setAccountVisible(false);
    logoutApi(undefined, {
      onSettled: () => {
        logout();
        router.replace("/(auth)/sign-in");
      },
    });
  };

  return (
    <>
      <ProfileHeader
        kidId={kidId}
        name={name}
        points={points}
        imageUrl={imageUrl}
        style={style}
        onPressProfile={() => setAccountVisible(true)}
      />
      <Modal
        visible={accountVisible}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={closeAccount}
        onDismiss={() => {
          if (achievementsPending.current) {
            achievementsPending.current = false;
            router.push("/kid-achievements");
          }
        }}
      >
        <View style={styles.overlay}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={closeAccount}
            accessibilityRole="button"
            accessibilityLabel={t("settings.closeAccount")}
          />
          <View
            style={[
              styles.sheet,
              { paddingBottom: Math.max(insets.bottom + 16, 32) },
            ]}
            accessibilityViewIsModal
          >
            <View style={styles.handle} />
            <Pressable
              style={styles.close}
              onPress={closeAccount}
              accessibilityRole="button"
              accessibilityLabel={t("common.close")}
            >
              <Ionicons name="close" size={22} color="#78716C" />
            </Pressable>
            <ScrollView
              style={{ width: "100%" }}
              contentContainerStyle={styles.sheetContent}
              showsVerticalScrollIndicator={false}
            >
              {confirmingLogout ? (
                <>
                  <Text style={styles.title}>{t("settings.logout")}</Text>
                  <Text style={styles.message}>
                    {t("settings.logoutConfirm")}
                  </Text>
                  <View style={styles.actions}>
                    <Pressable
                      style={[styles.actionButton, styles.cancelButton]}
                      onPress={() => setConfirmingLogout(false)}
                      accessibilityRole="button"
                    >
                      <Text style={styles.cancelText}>
                        {t("common.cancel")}
                      </Text>
                    </Pressable>
                    <Pressable
                      style={[styles.actionButton, styles.confirmButton]}
                      onPress={confirmLogout}
                      accessibilityRole="button"
                    >
                      <Text style={styles.confirmText}>{t("common.ok")}</Text>
                    </Pressable>
                  </View>
                </>
              ) : (
                <>
                  <View style={styles.avatarRing}>
                    <Image source={{ uri: avatarUrl }} style={styles.avatar} />
                    <View style={styles.avatarStar}>
                      <Ionicons name="star" size={19} color="#D97706" />
                    </View>
                  </View>
                  <Text style={styles.name}>{name}</Text>
                  <Text style={styles.greeting}>
                    {vi
                      ? "Mỗi ngày một chút, con giỏi hơn!"
                      : "Growing a little more every day!"}
                  </Text>
                  <View style={styles.starsCard}>
                    <View style={styles.starIcon}>
                      <Ionicons name="star" size={24} color="#F59E0B" />
                    </View>
                    <Text style={styles.starsLabel}>
                      {vi ? "Ngôi sao của con" : "Your stars"}
                    </Text>
                    <Text style={styles.starsValue}>{points}</Text>
                  </View>
                  <Pressable
                    style={styles.achievementCard}
                    onPress={openAchievements}
                    accessibilityRole="button"
                    accessibilityLabel={
                      vi
                        ? "Mở kho huy hiệu của con"
                        : "Open your badge collection"
                    }
                  >
                    <Image
                      source={ACHIEVEMENT_ARTWORK[1].image}
                      style={styles.badgePreview}
                      resizeMode="contain"
                    />
                    <View style={{ flex: 1, gap: 4 }}>
                      <Text style={styles.achievementTitle}>
                        {vi ? "Kho huy hiệu của con" : "Your badge collection"}
                      </Text>
                      <Text style={styles.achievementSubtitle}>
                        {vi
                          ? "Khám phá 7 huy hiệu thật xinh"
                          : "Explore 7 lovely badges"}
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={22}
                      color="#B45309"
                    />
                  </Pressable>
                  <Pressable
                    style={styles.continueButton}
                    onPress={closeAccount}
                    accessibilityRole="button"
                  >
                    <Ionicons
                      name="checkmark-circle-outline"
                      size={21}
                      color="#FFF"
                    />
                    <Text style={styles.continueText}>
                      {vi ? "Tiếp tục làm nhiệm vụ" : "Back to your tasks"}
                    </Text>
                  </Pressable>
                  <Pressable
                    style={styles.logoutButton}
                    onPress={() => setConfirmingLogout(true)}
                    accessibilityRole="button"
                  >
                    <Ionicons
                      name="log-out-outline"
                      size={18}
                      color="#9F4444"
                    />
                    <Text style={styles.logoutText}>
                      {t("settings.logout")}
                    </Text>
                  </Pressable>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
      <LoadingOverlay
        visible={isLoggingOut}
        message={t("settings.loggingOut")}
      />
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15, 23, 42, 0.45)",
  },
  sheet: {
    alignItems: "center",
    paddingTop: 12,
    maxHeight: "90%",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    backgroundColor: "#FFFBEB",
  },
  sheetContent: { alignItems: "center", paddingHorizontal: 24, paddingTop: 20 },
  handle: {
    width: 36,
    height: 4,
    backgroundColor: "#E7DBC4",
    borderRadius: 2,
    marginBottom: 8,
  },
  close: {
    position: "absolute",
    top: 12,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F5EEDC",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1,
  },
  avatarRing: {
    padding: 4,
    borderWidth: 2,
    borderColor: "#FCD34D",
    borderRadius: 50,
    marginBottom: 12,
  },
  avatar: { width: 78, height: 78, borderRadius: 39 },
  avatarStar: {
    position: "absolute",
    right: -3,
    bottom: 0,
    backgroundColor: "#FEF3C7",
    borderWidth: 3,
    borderColor: "#FFFBEB",
    borderRadius: 18,
    padding: 4,
  },
  name: {
    ...Typography.h2,
    color: Colors.parent.text,
    textAlign: "center",
    marginBottom: 4,
  },
  greeting: {
    fontSize: 14,
    lineHeight: 20,
    color: "#78716C",
    textAlign: "center",
    marginBottom: 22,
  },
  starsCard: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 18,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#F2E8CF",
    marginBottom: 12,
  },
  starIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
  },
  starsLabel: { flex: 1, fontSize: 15, fontWeight: "600", color: "#57534E" },
  starsValue: { fontSize: 26, fontWeight: "800", color: "#B45309" },
  achievementCard: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#FDE68A",
    padding: 14,
    borderRadius: 20,
    marginBottom: 20,
    minHeight: 92,
  },
  badgePreview: { width: 62, height: 70 },
  achievementTitle: {
    fontSize: 17,
    lineHeight: 23,
    fontWeight: "800",
    color: "#78350F",
  },
  achievementSubtitle: { fontSize: 13, lineHeight: 19, color: "#92400E" },
  continueButton: {
    width: "100%",
    minHeight: 50,
    padding: 14,
    borderRadius: 16,
    backgroundColor: Colors.parent.primary,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  continueText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFF",
    flexShrink: 1,
  },
  logoutButton: {
    minHeight: 48,
    width: "100%",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  logoutText: { fontSize: 14, color: "#9F4444", fontWeight: "600" },
  title: { ...Typography.h2, color: Colors.parent.text, marginBottom: 12 },
  message: {
    ...Typography.bodyMedium,
    color: Colors.parent.textMuted,
    textAlign: "center",
    lineHeight: 23,
    marginBottom: 28,
  },
  actions: { flexDirection: "row", gap: 12, width: "100%" },
  actionButton: {
    flex: 1,
    minHeight: 48,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  cancelButton: { backgroundColor: Colors.parent.border },
  confirmButton: { backgroundColor: Colors.parent.primary },
  cancelText: {
    ...Typography.bodyLarge,
    color: Colors.parent.text,
    fontWeight: "600",
  },
  confirmText: { ...Typography.bodyLarge, color: "#FFFFFF", fontWeight: "700" },
});
