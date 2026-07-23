import React, { forwardRef } from 'react';
import { TouchableOpacity as RNTouchableOpacity, TouchableOpacityProps, View } from 'react-native';
import * as Haptics from 'expo-haptics';

export const HapticTouchableOpacity = forwardRef<View, TouchableOpacityProps>(
  ({ onPress, ...props }, ref) => {
    const handlePress = (e: any) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      if (onPress) {
        onPress(e);
      }
    };

    return <RNTouchableOpacity ref={ref as any} onPress={handlePress} {...props} />;
  }
);
