import React from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  StyleProp,
  ViewStyle,
  ScrollViewProps,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { Typography } from "../../constants/Typography";
import { SessionRoleBadge } from "../profile/SessionRoleBadge";

interface ParentScreenProps extends ScrollViewProps {
  title?: string;
  children: React.ReactNode;
  headerRight?: React.ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  noScroll?: boolean;
}

export function ParentScreen({
  title,
  children,
  headerRight,
  contentContainerStyle,
  noScroll = false,
  ...scrollViewProps
}: ParentScreenProps) {
  const insets = useSafeAreaInsets();

  const Header = () => {
    if (!title && !headerRight) return null;
    return (
      <View style={[styles.header, { paddingTop: insets.top + 24 }]}>
        {title ? (
          <View style={styles.headerCopy}>
            <SessionRoleBadge />
            <Text style={styles.title}>{title}</Text>
          </View>
        ) : (
          <View />
        )}
        {headerRight && <View>{headerRight}</View>}
      </View>
    );
  };

  if (noScroll) {
    return (
      <View style={styles.container}>
        <Header />
        <View style={[styles.content, contentContainerStyle]}>{children}</View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
        {...scrollViewProps}
      >
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.parent.background,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: Colors.parent.background,
  },
  title: {
    ...Typography.h1,
    color: Colors.parent.text,
    fontSize: 28,
  },
  headerCopy: { flex: 1, minWidth: 0, gap: 6 },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 100, // Extra padding for bottom tabs
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
});
