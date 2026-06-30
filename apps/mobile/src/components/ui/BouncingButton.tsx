import React from 'react';
import { StyleSheet, Text, Pressable, PressableProps, ViewStyle, TextStyle, StyleProp } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Colors } from '../../constants/Colors';
import { Typography } from '../../constants/Typography';
import * as Haptics from 'expo-haptics';
import { useColorScheme } from 'react-native';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface BouncingButtonProps extends PressableProps {
  title: string;
  variant?: 'primary' | 'success' | 'danger' | 'secondary';
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  activeScale?: number;
}

export const BouncingButton: React.FC<BouncingButtonProps> = ({
  title,
  variant = 'primary',
  style,
  textStyle,
  activeScale = 0.96,
  onPress,
  children,
  ...props
}) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  const colorScheme = useColorScheme();
  const theme = colorScheme === 'dark' ? Colors.dark : Colors.light;

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  const getBgColor = () => {
    switch (variant) {
      case 'primary':
        return theme.primary;
      case 'success':
        return theme.success;
      case 'danger':
        return theme.danger;
      case 'secondary':
        return theme.border;
      default:
        return theme.primary;
    }
  };

  const handlePressIn = () => {
    scale.value = withSpring(activeScale, { damping: 10, stiffness: 400 });
    opacity.value = withTiming(0.9, { duration: 100 });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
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
      {children ? children : (
        <Text style={[styles.text, { color: variant === 'secondary' ? theme.text : '#1A1A2E' }, textStyle]}>{title}</Text>
      )}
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
