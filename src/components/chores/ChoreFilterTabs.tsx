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
  equalWidth?: boolean;
}

export const ChoreFilterTabs: React.FC<ChoreFilterTabsProps> = ({
  tabs,
  activeTab,
  onTabChange,
  style,
  equalWidth = true,
}) => {
  const isEqual = equalWidth && tabs.length <= 4;

  const renderTab = (tab: TabOption) => {
    const isActive = activeTab === tab.key;
    const showBadge = tab.showBadge !== false && typeof tab.count === "number";

    return (
      <TouchableOpacity
        key={tab.key}
        activeOpacity={1}
        style={[
          styles.tabItem,
          isEqual && styles.equalTabItem,
          isActive && styles.tabItemActive,
        ]}
        onPress={() => onTabChange(tab.key)}
        accessibilityRole="tab"
        accessibilityState={{ selected: isActive }}
      >
        <Text
          style={[styles.tabText, isActive && styles.tabTextActive]}
          numberOfLines={1}
        >
          {tab.title}
        </Text>
        {showBadge && tab.count! > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{tab.count}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (isEqual) {
    return (
      <View style={[styles.tabsContainer, style]}>
        <View style={styles.equalTabsRow}>{tabs.map(renderTab)}</View>
      </View>
    );
  }

  return (
    <View style={[styles.tabsContainer, style]}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsScroll}
      >
        {tabs.map(renderTab)}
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
  equalTabsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 8,
  },
  tabItem: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#E8EEF5", // Softer intermediate gray-slate
    borderWidth: 1,
    borderColor: "#E8EEF5",
    gap: 6,
  },
  equalTabItem: {
    flex: 1,
    paddingHorizontal: 4,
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
