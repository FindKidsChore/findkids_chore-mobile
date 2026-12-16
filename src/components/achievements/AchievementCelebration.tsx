import { useRef, useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAchievements } from "../../hooks/useAchievements";
import { useAchievementsControllerSeen } from "../../api/achievements/achievements";
import { ACHIEVEMENT_ARTWORK } from "../../constants/Achievements";
import { useTranslation } from "../../i18n/useTranslation";
import { BadgeImage } from "./BadgeImage";

export function AchievementCelebration({ allowed }: { allowed: boolean }) {
  const { data, refetch } = useAchievements();
  const { mutateAsync: markSeen } = useAchievementsControllerSeen();
  const { language } = useTranslation();
  const vi = language === "vi";
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [deferred, setDeferred] = useState(false);
  const navigateAfterDismiss = useRef(false);
  const fresh = data?.items.filter((b) => b.isNew) ?? [];
  const confirm = async (openCollection: boolean) => {
    if (busy) return;
    setBusy(true);
    setError(false);
    try {
      await Promise.all(fresh.map((b) => markSeen({ code: b.code })));
      if (openCollection && Platform.OS === "ios")
        navigateAfterDismiss.current = true;
      await refetch();
      if (openCollection && Platform.OS !== "ios")
        router.push("/kid-achievements");
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      transparent
      animationType="fade"
      visible={allowed && !deferred && fresh.length > 0}
      onDismiss={() => {
        if (navigateAfterDismiss.current) {
          navigateAfterDismiss.current = false;
          router.push("/kid-achievements");
        }
      }}
      onRequestClose={() => void confirm(false)}
    >
      <View style={styles.backdrop}>
        <View
          style={[styles.card, { paddingBottom: Math.max(24, insets.bottom) }]}
          accessibilityViewIsModal
        >
          <Text style={styles.title}>
            {vi ? "Con giỏi quá! 🎉" : "Well done! 🎉"}
          </Text>
          <Text style={styles.subtitle}>
            {vi
              ? `Con vừa nhận ${fresh.length} huy hiệu mới`
              : `You earned ${fresh.length} new badge${fresh.length > 1 ? "s" : ""}`}
          </Text>
          <ScrollView
            style={{ maxHeight: 330 }}
            contentContainerStyle={styles.badges}
          >
            {fresh.map((badge) => {
              const art = ACHIEVEMENT_ARTWORK.find((b) => b.id === badge.code);
              return art ? (
                <View key={badge.code} style={styles.badge}>
                  <BadgeImage
                    uri={badge.imageUrl}
                    fallback={art.image}
                    style={{ width: 112, height: 120 }}
                    resizeMode="contain"
                  />
                  <Text style={styles.name}>{art.name[language]}</Text>
                </View>
              ) : null;
            })}
          </ScrollView>
          {error && (
            <Text style={styles.subtitle}>
              {vi
                ? "Chưa lưu được. Con thử lại nhé."
                : "Could not save. Please try again."}
            </Text>
          )}
          {error && (
            <Pressable
              accessibilityRole="button"
              style={styles.secondary}
              onPress={() => setDeferred(true)}
            >
              <Text style={styles.subtitle}>
                {vi ? "Để sau nhé" : "Maybe later"}
              </Text>
            </Pressable>
          )}
          <Pressable
            accessibilityRole="button"
            style={styles.button}
            disabled={busy}
            onPress={() => void confirm(true)}
          >
            <Text style={styles.buttonText}>
              {vi ? "Xem kho huy hiệu" : "View my badges"}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            style={styles.secondary}
            disabled={busy}
            onPress={() => void confirm(false)}
          >
            <Text style={styles.subtitle}>
              {vi ? "Tiếp tục nào!" : "Keep going!"}
            </Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "rgba(28,25,23,0.5)",
  },
  card: {
    backgroundColor: "#FFFBEB",
    padding: 24,
    borderRadius: 28,
    gap: 14,
    maxHeight: "90%",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#44403C",
    textAlign: "center",
  },
  subtitle: { fontSize: 16, color: "#78716C", textAlign: "center" },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 12,
  },
  badge: { width: 125, alignItems: "center", gap: 6 },
  name: {
    fontSize: 15,
    fontWeight: "700",
    color: "#57534E",
    textAlign: "center",
  },
  button: {
    minHeight: 50,
    borderRadius: 18,
    justifyContent: "center",
    backgroundColor: "#65A30D",
    padding: 12,
  },
  buttonText: {
    color: "white",
    fontSize: 17,
    textAlign: "center",
    fontWeight: "700",
  },
  secondary: { minHeight: 48, justifyContent: "center" },
});
