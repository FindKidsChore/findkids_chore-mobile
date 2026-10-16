import React from "react";
import { Pressable, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

interface ControlButtonProps {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  onPress: () => void | Promise<void>;
  selected?: boolean;
  destructive?: boolean;
  disabled?: boolean;
  large?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const ControlButton = ({
  icon,
  label,
  onPress,
  selected,
  destructive,
  disabled,
  large,
}: ControlButtonProps) => {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    void onPress();
  };

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={handlePress}
      onPressIn={() => (scale.value = withSpring(0.9))}
      onPressOut={() => (scale.value = withSpring(1))}
      style={animatedStyle}
      className={`${large ? "h-[72px] w-[72px]" : "h-14 w-14"} items-center justify-center rounded-full border ${
        destructive
          ? "border-rose-300/40 bg-rose-500"
          : selected
            ? "border-lime-200/30 bg-slate-700/90"
            : "border-rose-200/30 bg-rose-400/90"
      } ${disabled ? "opacity-40" : "opacity-100"}`}
    >
      <Ionicons
        name={icon}
        size={large ? 31 : 25}
        color="#F8FAFC"
        style={destructive ? { transform: [{ rotate: "135deg" }] } : undefined}
      />
    </AnimatedPressable>
  );
};

interface CallControlsProps {
  microphoneEnabled: boolean;
  cameraEnabled: boolean;
  isVideoCall: boolean;
  disabled?: boolean;
  onToggleMicrophone: () => void | Promise<void>;
  onToggleCamera: () => void | Promise<void>;
  onFlipCamera: () => void | Promise<void>;
  onDisconnect: () => void;
}

export const CallControls = ({
  microphoneEnabled,
  cameraEnabled,
  isVideoCall,
  disabled,
  onToggleMicrophone,
  onToggleCamera,
  onFlipCamera,
  onDisconnect,
}: CallControlsProps) => (
  <View className="flex-row items-center justify-center gap-3 rounded-full border border-white/10 bg-slate-950/70 px-3 py-3 shadow-xl shadow-black/50">
    <ControlButton
      icon={microphoneEnabled ? "mic" : "mic-off"}
      label={microphoneEnabled ? "Tắt micrô" : "Bật micrô"}
      selected={microphoneEnabled}
      disabled={disabled}
      onPress={onToggleMicrophone}
    />
    {isVideoCall && (
      <ControlButton
        icon={cameraEnabled ? "videocam" : "videocam-off"}
        label={cameraEnabled ? "Tắt camera" : "Bật camera"}
        selected={cameraEnabled}
        disabled={disabled}
        onPress={onToggleCamera}
      />
    )}
    {isVideoCall && (
      <ControlButton
        icon="camera-reverse"
        label="Đổi camera trước hoặc sau"
        selected
        disabled={disabled || !cameraEnabled}
        onPress={onFlipCamera}
      />
    )}
    <ControlButton
      icon="call"
      label="Kết thúc cuộc gọi"
      destructive
      large
      onPress={onDisconnect}
    />
  </View>
);
