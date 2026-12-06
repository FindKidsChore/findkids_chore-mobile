import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import { Typography } from "../../constants/Typography";
import { Colors } from "../../constants/Colors";
import { useTranslation } from "../../i18n/useTranslation";

export interface KidItem {
  id: string;
  name: string;
  [key: string]: any;
}

export type KidSelectorProps = {
  kids: KidItem[];
  initialKidId?: string | null;
  onSelectKid: (kidId: string) => void;
  showDivider?: boolean;
  disabled?: boolean;
} & (
  | { selectedKidId: string | null; selectedKidIds?: never }
  | { selectedKidId?: never; selectedKidIds: readonly string[] }
);

export function KidSelector({
  kids,
  selectedKidId,
  selectedKidIds,
  initialKidId,
  onSelectKid,
  showDivider = true,
  disabled = false,
}: KidSelectorProps) {
  const { t } = useTranslation();
  // Put initial/focused kid at the front of the list, stable during user selection
  const sortedKids = React.useMemo(() => {
    if (!kids || kids.length === 0) return [];
    const focusId = initialKidId || selectedKidId;
    if (!focusId) return kids;

    const focusIndex = kids.findIndex((k) => k.id === focusId);
    if (focusIndex <= 0) return kids;

    const focusedKid = kids[focusIndex];
    const otherKids = kids.filter((k) => k.id !== focusId);
    return [focusedKid, ...otherKids];
  }, [kids, initialKidId, selectedKidId]);

  if (!sortedKids.length) return null;
  return (
    <>
      {showDivider && <View style={styles.divider} />}
      <View style={styles.inputRow}>
        <Text style={styles.rowLabel}>{t("chores.assignTo")}</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {sortedKids.map((kid) => {
            const isSelected =
              selectedKidIds?.includes(kid.id) ?? selectedKidId === kid.id;
            return (
              <TouchableOpacity
                key={kid.id}
                onPress={() => onSelectKid(kid.id)}
                disabled={disabled}
                accessibilityRole="tab"
                accessibilityState={{ selected: isSelected, disabled }}
                style={[
                  styles.grayPill,
                  isSelected
                    ? { backgroundColor: Colors.parent.primary }
                    : { backgroundColor: "#F3F4F6" },
                ]}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.grayPillText,
                    isSelected
                      ? { color: "#FFFFFF", fontWeight: "600" }
                      : { color: "#4B5563", fontWeight: "500" },
                  ]}
                >
                  {kid.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginLeft: 16,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    height: 56,
  },
  rowLabel: {
    ...Typography.bodyMedium,
    color: Colors.parent.text,
    marginRight: 16,
  },
  scrollContent: {
    gap: 10,
    alignItems: "center",
  },
  grayPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  grayPillText: {
    ...Typography.bodyMedium,
    fontSize: 14,
  },
});
