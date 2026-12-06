import { useTranslation } from "../../i18n/useTranslation";
import { Ionicons } from "@expo/vector-icons";
import { useContext } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { Colors } from "../../constants/Colors";
import { KidPetContext } from "./KidPetContext";

export function PetStreakEntry() {
  const { t } = useTranslation();
  const pet = useContext(KidPetContext);
  if (!pet) return null;

  const canRestore =
    pet.status?.state === "LOST" && pet.status.restoresRemaining > 0;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={pet.open}
      style={styles.entry}
    >
      <Ionicons name="paw-outline" size={18} color={Colors.parent.text} />
      <Text style={styles.label}>
        {canRestore ? t("pet.restore") : t("pet.title")}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  entry: {
    minHeight: 44,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    borderRadius: 24,
    backgroundColor: `${Colors.parent.primary}24`,
    marginTop: 4,
  },
  label: { color: Colors.parent.text, fontWeight: "700" },
});
