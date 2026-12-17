import { HapticTouchableOpacity as TouchableOpacity } from "./HapticTouchableOpacity";
import React from "react";
import {
  StyleSheet,
  Text,
  TouchableOpacityProps,
  ViewStyle,
  TextStyle,
  StyleProp,
} from "react-native";
import { Colors } from "../../constants/Colors";
import { Typography } from "../../constants/Typography";
import { useColorScheme } from "react-native";

interface PrimaryButtonProps extends TouchableOpacityProps {
  haptic?: boolean;
  title: string;
  variant?: "primary" | "success" | "danger" | "secondary";
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  title,
  variant = "primary",
  style,
  textStyle,
  onPress,
  children,
  ...props
}) => {
  const colorScheme = useColorScheme();
  const theme = colorScheme === "dark" ? Colors.dark : Colors.light;

  const getBgColor = () => {
    switch (variant) {
      case "primary":
        return theme.primary;
      case "success":
        return theme.success;
      case "danger":
        return theme.danger;
      case "secondary":
        return theme.border;
      default:
        return theme.primary;
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={[styles.button, { backgroundColor: getBgColor() }, style]}
      {...props}
    >
      {children ? (
        children
      ) : (
        <Text
          style={[
            styles.text,
            { color: variant === "secondary" ? theme.text : "#1A1A2E" },
            textStyle,
          ]}
        >
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 100, // Candy-style fully rounded
    alignItems: "center",
    justifyContent: "center",
    // shadowColor: '#000',
    // shadowOffset: { width: 0, height: 4 },
    // shadowOpacity: 0.15,
    // shadowRadius: 8,
    elevation: 5,
  },
  text: {
    ...Typography.button,
    color: Colors.light.text,
  },
});
