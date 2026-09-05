import React, { forwardRef } from "react";
import {
  TouchableOpacity as RNTouchableOpacity,
  TouchableOpacityProps,
  View,
} from "react-native";
import * as Haptics from "expo-haptics";

export const HapticTouchableOpacity = forwardRef<View, TouchableOpacityProps>(
  ({ onPress, onLongPress, ...props }, ref) => {
    const handlePress = (e: any) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (onPress) {
        onPress(e);
      }
    };

    const handleLongPress = (e: any) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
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
  },
);
