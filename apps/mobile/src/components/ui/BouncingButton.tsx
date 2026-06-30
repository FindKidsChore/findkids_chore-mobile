import React from 'react';
import { StyleSheet, Text, Pressable, PressableProps, ViewStyle, TextStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Colors } from '../../constants/Colors';
import { Typography } from '../../constants/Typography';
// import * as Haptics from 'expo-haptics'; // Uncomment when expo-haptics is installed

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface BouncingButtonProps extends PressableProps {
  title: string;
  variant?: 'primary' | 'success' | 'danger' | 'secondary';
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const BouncingButton: React.FC<BouncingButtonProps> = ({
  title,
  variant = 'primary',
  style,
  textStyle,
  onPress,
  ...props
}) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  const getBgColor = () => {
    switch (variant) {
      case 'primary':
        return Colors.light.primary;
      case 'success':
        return Colors.light.success;
      case 'danger':
        return Colors.light.danger;
      case 'secondary':
        return Colors.light.border;
      default:
        return Colors.light.primary;
    }
  };

  const handlePressIn = () => {
    scale.value = withSpring(0.92, { damping: 10, stiffness: 400 });
    opacity.value = withTiming(0.8, { duration: 100 });
    // Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 10, stiffness: 400 });
    opacity.value = withTiming(1, { duration: 100 });
  };

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      style={[
        styles.button,
        { backgroundColor: getBgColor() },
        style,
        animatedStyle,
      ]}
      {...props}
    >
      <Text style={[styles.text, textStyle]}>{title}</Text>
    </AnimatedPressable>
  );
};

const styles = StyleSheet.create({
  button: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 100, // Candy-style fully rounded
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  text: {
    ...Typography.button,
    color: Colors.light.text,
  },
});
