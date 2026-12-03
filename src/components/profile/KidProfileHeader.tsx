import { useTranslation } from "../../i18n/useTranslation";
import { useRef, useState } from "react";
import { Image, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Typography } from "../../constants/Typography";
import { useLogout } from "../../hooks/useAuthQueries";
import { useAuthStore } from "../../store/useAuthStore";
import { LoadingOverlay } from "../ui/LoadingOverlay";
import { ProfileHeader } from "./ProfileHeader";
import { useKidPetBlock } from "../pet-streak/KidPetContext";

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
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const logout = useAuthStore((state) => state.logout);
  const { mutate: logoutApi, isPending: isLoggingOut } = useLogout();
  const [accountVisible, setAccountVisible] = useState(false);
  useKidPetBlock(accountVisible || isLoggingOut);
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const logoutStartedRef = useRef(false);
  const avatarUrl =
    imageUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(name || "Bé")}&background=FEF3C7&color=F59E0B`;

  const closeAccount = () => {
    if (isLoggingOut) return;
    setAccountVisible(false);
    setConfirmingLogout(false);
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
                    <Text style={styles.cancelText}>{t("common.cancel")}</Text>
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
                <Image source={{ uri: avatarUrl }} style={styles.avatar} />
                <Text style={styles.name}>{name}</Text>
                <Pressable
                  style={styles.logoutButton}
                  onPress={() => setConfirmingLogout(true)}
                  accessibilityRole="button"
                >
                  <Text style={styles.logoutText}>{t("settings.logout")}</Text>
                </Pressable>
              </>
            )}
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
    paddingTop: 28,
    paddingHorizontal: 24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: Colors.parent.background,
  },
  avatar: { width: 88, height: 88, borderRadius: 44, marginBottom: 14 },
  name: {
    ...Typography.h2,
    color: Colors.parent.text,
    textAlign: "center",
    marginBottom: 28,
  },
  logoutButton: {
    minHeight: 48,
    width: "100%",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.parent.danger,
  },
  logoutText: { ...Typography.bodyLarge, color: "#FFFFFF", fontWeight: "700" },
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
