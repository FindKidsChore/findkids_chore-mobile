import { LANGUAGE_LABELS, useTranslation } from "../../src/i18n/useTranslation";
import { HapticTouchableOpacity as TouchableOpacity } from "../../src/components/ui/HapticTouchableOpacity";
import { View, Text, StyleSheet, Image, Linking, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ParentScreen } from "../../src/components/layout/ParentScreen";
import { useAuthStore } from "../../src/store/useAuthStore";
import { useWeekStart } from "../../src/store/weekStartPreferences";
import { useLogout } from "../../src/hooks/useAuthQueries";
import { usePushPreferences } from "../../src/hooks/use-push-preferences";
import { LoadingOverlay } from "../../src/components/ui/LoadingOverlay";
import { ConfirmBottomSheet } from "../../src/components/ui/ConfirmBottomSheet";

import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import LottieView from "lottie-react-native";

export default function SettingsScreen() {
  const { t, language } = useTranslation();
  const weekStart = useWeekStart();
  const { data: pushPreferences } = usePushPreferences();
  const { logout, name, userId, avatarUrl } = useAuthStore();
  const { mutate: logoutApi, isPending: isLoggingOut } = useLogout();
  const router = useRouter();
  const [logoutConfirmVisible, setLogoutConfirmVisible] = useState(false);
  const logoutStartedRef = useRef(false);

  const userName = name || "User";

  const lottieRef = useRef<LottieView>(null);

  useFocusEffect(
    useCallback(() => {
      if (lottieRef.current) {
        lottieRef.current.reset();
        lottieRef.current.play();
      }
    }, []),
  );

  const handlePress = () => {
    // Reset về frame 0 và chạy lại 1 lần
    lottieRef.current?.reset();
    lottieRef.current?.play();
  };

  const handleLogout = () => {
    if (!isLoggingOut && !logoutStartedRef.current)
      setLogoutConfirmVisible(true);
  };

  const handleOpenAbout = async () => {
    try {
      await Linking.openURL("https://finkidschore.site/vi");
    } catch {
      Alert.alert(t("common.error"), t("settings.openWebsiteError"));
    }
  };

  const confirmLogout = () => {
    if (logoutStartedRef.current) return;
    logoutStartedRef.current = true;
    setLogoutConfirmVisible(false);
    logoutApi(undefined, {
      onSettled: () => {
        logout();
        router.replace("/(auth)/sign-in");
      },
    });
  };

  const SettingItem = ({
    iconName,
    iconColor = "#fff",
    iconBgColor,
    title,
    value,
    onPress,
    isDestructive = false,
  }: any) => (
    <TouchableOpacity
      haptic={false}
      style={styles.settingItem}
      onPress={onPress}
      accessibilityRole="button"
    >
      <View style={styles.settingItemLeft}>
        <View style={[styles.iconContainer, { backgroundColor: iconBgColor }]}>
          <Ionicons name={iconName} size={18} color={iconColor} />
        </View>
        <Text
          style={[styles.settingTitle, isDestructive && styles.destructiveText]}
        >
          {title}
        </Text>
      </View>
      <View style={styles.settingItemRight}>
        {value && <Text style={styles.settingValue}>{value}</Text>}
        <Ionicons name="chevron-forward" size={20} color="#c7c7cc" />
      </View>
    </TouchableOpacity>
  );

  return (
    <ParentScreen title={t("settings.title")}>
      {/* Premium Banner */}
      <TouchableOpacity
        style={styles.premiumBanner}
        activeOpacity={0.7}
        onPress={handlePress}
      >
        {/* <Text style={styles.premiumEmoji}>⭐</Text> */}
        <LottieView
          ref={lottieRef}
          source={require("../../assets/lottie/star-currency.json")}
          autoPlay={true}
          loop={false}
          style={{ width: 90, height: 90, transform: [{ scale: 1.5 }] }}
        />
        <View style={styles.premiumTextContainer}>
          <Text style={styles.premiumTitle}>FindKids Premium</Text>
          <Text style={styles.premiumSubtitle}>
            {t("settings.premiumTagline")}
          </Text>
        </View>
      </TouchableOpacity>

      {/* Card 1: User & Family */}
      <View style={styles.card}>
        <TouchableOpacity
          haptic={false}
          style={styles.settingItem}
          accessibilityRole="button"
          accessibilityLabel={t("settings.editParent")}
          disabled={!userId}
          onPress={() => {
            if (userId)
              router.push({
                pathname: "/parent-profile",
                params: { parentId: userId },
              });
          }}
        >
          <View style={styles.settingItemLeft}>
            {avatarUrl ? (
              <Image source={{ uri: avatarUrl }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={20} color="#d1d1d6" />
              </View>
            )}
            <Text style={styles.settingTitle}>{userName}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#c7c7cc" />
        </TouchableOpacity>

        <View style={styles.divider} />

        <SettingItem
          iconName="people"
          iconBgColor="#00b9e8"
          title={t("family.title")}
          onPress={() => router.push("/family-settings")}
        />
      </View>

      {/* Card 2: System Settings */}
      <View style={styles.card}>
        <SettingItem
          iconName="calendar"
          iconBgColor="#5184f9"
          title={t("settings.weekStart")}
          value={t(weekStart === 0 ? "settings.sunday" : "settings.monday")}
          onPress={() => router.push("/week-start-settings")}
        />
        <View style={styles.divider} />
        <SettingItem
          iconName="globe"
          iconBgColor="#00b25e"
          title={t("settings.language")}
          value={LANGUAGE_LABELS[language]}
          onPress={() => router.push("/language-settings")}
        />
        <View style={styles.divider} />
        <SettingItem
          iconName="notifications"
          iconBgColor="#ff7347"
          title={t("settings.notifications")}
          value={
            pushPreferences &&
            t(pushPreferences.enabled ? "settings.on" : "settings.off")
          }
          onPress={() => router.push("/notification-settings")}
        />
      </View>

      {/* Card 3: About & Logout */}
      <View style={styles.card}>
        <SettingItem
          iconName="information-circle"
          iconBgColor="#8fc517"
          title={t("settings.about")}
          onPress={handleOpenAbout}
        />
        <View style={styles.divider} />
        <SettingItem
          iconName="log-out"
          iconBgColor="#ff3b30"
          title={t("settings.logout")}
          isDestructive={true}
          onPress={handleLogout}
        />
      </View>

      <ConfirmBottomSheet
        visible={logoutConfirmVisible}
        title={t("settings.logout")}
        message={t("settings.logoutConfirm")}
        onCancel={() => setLogoutConfirmVisible(false)}
        onConfirm={confirmLogout}
      />
      <LoadingOverlay
        visible={isLoggingOut}
        message={t("settings.loggingOut")}
      />
    </ParentScreen>
  );
}

const styles = StyleSheet.create({
  premiumBanner: {
    backgroundColor: "#8fc517",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    shadowColor: "#8fc517",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  premiumEmoji: {
    fontSize: 48,
    marginRight: 16,
  },
  premiumTextContainer: {
    flex: 1,
  },
  premiumTitle: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  premiumSubtitle: {
    color: "#ffffff",
    fontSize: 14,
    opacity: 0.9,
    lineHeight: 20,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 12,
    marginBottom: 20,
    overflow: "hidden",
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: "#ffffff",
  },
  settingItemLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
  },
  avatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f2f2f7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  avatarImage: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 14,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
    marginLeft: 2,
  },
  settingTitle: {
    flexShrink: 1,
    fontSize: 16,
    color: "#1c1c1e",
    fontWeight: "500",
  },
  destructiveText: {
    color: "#ff3b30",
  },
  settingItemRight: {
    flexShrink: 1,
    maxWidth: "44%",
    marginLeft: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  settingValue: {
    flexShrink: 1,
    textAlign: "right",
    fontSize: 15,
    color: "#8e8e93",
    marginRight: 8,
  },
  divider: {
    height: 1,
    backgroundColor: "#f2f2f7",
    marginLeft: 62,
  },
});
