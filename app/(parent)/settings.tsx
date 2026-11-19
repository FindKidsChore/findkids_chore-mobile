import { HapticTouchableOpacity as TouchableOpacity } from "../../src/components/ui/HapticTouchableOpacity";
import { View, Text, StyleSheet, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ParentScreen } from "../../src/components/layout/ParentScreen";
import { useAuthStore } from "../../src/store/useAuthStore";
import { useLogout } from "../../src/hooks/useAuthQueries";
import { LoadingOverlay } from "../../src/components/ui/LoadingOverlay";
import { ConfirmBottomSheet } from "../../src/components/ui/ConfirmBottomSheet";

import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useRef, useState } from "react";
import LottieView from "lottie-react-native";

export default function SettingsScreen() {
  const { logout, name, avatarUrl } = useAuthStore();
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
    <TouchableOpacity style={styles.settingItem} onPress={onPress}>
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
    <ParentScreen title="Cài đặt">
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
            Xây dựng thói quen thay đổi cuộc sống
          </Text>
        </View>
      </TouchableOpacity>

      {/* Card 1: User & Family */}
      <View style={styles.card}>
        <TouchableOpacity style={styles.settingItem} onPress={() => {}}>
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
          title="Gia đình"
          onPress={() => router.push("/family-settings")}
        />
      </View>

      {/* Card 2: System Settings */}
      <View style={styles.card}>
        <SettingItem
          iconName="calendar"
          iconBgColor="#5184f9"
          title="Bắt đầu tuần vào"
          value="Chủ nhật"
          onPress={() => {}}
        />
        <View style={styles.divider} />
        <SettingItem
          iconName="contrast"
          iconBgColor="#834ff4"
          title="Giao diện"
          value="Hệ thống"
          onPress={() => {}}
        />
        <View style={styles.divider} />
        <SettingItem
          iconName="globe"
          iconBgColor="#00b25e"
          title="Ngôn ngữ"
          value="Tiếng Việt"
          onPress={() => {}}
        />
        <View style={styles.divider} />
        <SettingItem
          iconName="notifications"
          iconBgColor="#ff7347"
          title="Thông báo"
          value="Tắt"
          onPress={() => {}}
        />
      </View>

      {/* Card 3: Help & Contact & Logout */}
      <View style={styles.card}>
        <SettingItem
          iconName="help-circle"
          iconBgColor="#8fc517"
          title="Câu hỏi thường gặp"
          onPress={() => {}}
        />
        <View style={styles.divider} />
        <SettingItem
          iconName="mail"
          iconBgColor="#8fc517"
          title="Liên Hệ Chúng Tôi"
          onPress={() => {}}
        />
        <View style={styles.divider} />
        <SettingItem
          iconName="shield-checkmark"
          iconBgColor="#34c759"
          title="Mã PIN bảo mật"
          onPress={() => router.push("/set-pin")}
        />
        <View style={styles.divider} />
        <SettingItem
          iconName="log-out"
          iconBgColor="#ff3b30"
          title="Đăng xuất"
          isDestructive={true}
          onPress={handleLogout}
        />
      </View>

      <ConfirmBottomSheet
        visible={logoutConfirmVisible}
        title="Đăng xuất"
        message="Bạn có chắc chắn muốn đăng xuất không?"
        onCancel={() => setLogoutConfirmVisible(false)}
        onConfirm={confirmLogout}
      />
      <LoadingOverlay visible={isLoggingOut} message="Đang đăng xuất..." />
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
    fontSize: 16,
    color: "#1c1c1e",
    fontWeight: "500",
  },
  destructiveText: {
    color: "#ff3b30",
  },
  settingItemRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  settingValue: {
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
