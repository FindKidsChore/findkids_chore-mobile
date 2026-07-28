import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { Typography } from "../../constants/Typography";
import { Colors } from "../../constants/Colors";

export interface TabOption {
  key: string;
  title: string;
  count?: number;
  showBadge?: boolean;
}

export interface ChoreFilterTabsProps {
  tabs: TabOption[];
  activeTab: string;
  onTabChange: (key: string) => void;
  style?: any;
}

export const ChoreFilterTabs: React.FC<ChoreFilterTabsProps> = ({
  tabs,
  activeTab,
  onTabChange,
  style,
}) => {
  return (
    <View style={[styles.tabsContainer, style]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsScroll}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          const showBadge =
            tab.showBadge !== false && typeof tab.count === "number";

          return (
            <TouchableOpacity
              key={tab.key}
              activeOpacity={1}
              style={[styles.tabItem, isActive && styles.tabItemActive]}
              onPress={() => onTabChange(tab.key)}
            >
              <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                {tab.title}
              </Text>
              {showBadge && tab.count! > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{tab.count}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  tabsContainer: {
    paddingTop: 12,
    paddingBottom: 14,
  },
  tabsScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  tabItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#E8EEF5", // Softer intermediate gray-slate
    borderWidth: 1,
    borderColor: "#E8EEF5",
    gap: 6,
  },
  tabItemActive: {
    backgroundColor: Colors.parent.primary, // Lime Green (#8CC63F)
    borderColor: Colors.parent.primary,
  },
  tabText: {
    ...Typography.bodyMedium,
    color: "#64748B", // Slate 500
    fontWeight: "600",
  },
  tabTextActive: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  badge: {
    backgroundColor: "#EF4444",
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "bold",
  },
});
