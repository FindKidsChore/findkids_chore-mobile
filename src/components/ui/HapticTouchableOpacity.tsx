import React, { forwardRef } from "react";
import {
  TouchableOpacity as RNTouchableOpacity,
  TouchableOpacityProps,
  View,
} from "react-native";
import * as Haptics from "expo-haptics";

export interface HapticTouchableOpacityProps extends TouchableOpacityProps {
  /** Disable feedback for navigation, previews, and opening or closing UI. */
  haptic?: boolean;
}

export const HapticTouchableOpacity = forwardRef<
  View,
  HapticTouchableOpacityProps
>(({ onPress, onLongPress, haptic = true, ...props }, ref) => {
  const handlePress = (e: any) => {
    if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (onPress) {
      onPress(e);
    }
  };

  const handleLongPress = (e: any) => {
    if (haptic) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (onLongPress) {
      onLongPress(e);
    }
  };

  return (
    <RNTouchableOpacity
      ref={ref as any}
      onPress={onPress ? handlePress : undefined}
      onLongPress={onLongPress ? handleLongPress : undefined}
      {...props}
    />
  );
});
