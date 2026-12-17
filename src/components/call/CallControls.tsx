import React from "react";
import { Pressable, Text, View } from "react-native";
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
  light?: boolean;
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
  light,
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
      className={`${large ? "h-20 w-20" : "h-14 w-14"} items-center justify-center rounded-full ${
        destructive ? "bg-[#FF493F]" : light ? "bg-white" : "bg-[#555761]"
      } ${disabled ? "opacity-40" : "opacity-100"}`}
    >
      <Ionicons
        name={icon}
        size={large ? 31 : 25}
        color={light && !destructive ? "#101827" : "#F8FAFC"}
        style={destructive ? { transform: [{ rotate: "135deg" }] } : undefined}
      />
    </AnimatedPressable>
  );
};

interface CallControlsProps {
  microphoneEnabled: boolean;
  cameraEnabled: boolean;
  isVideoCall: boolean;
  speakerEnabled: boolean;
  disabled?: boolean;
  onToggleSpeaker: () => void | Promise<void>;
  onToggleMicrophone: () => void | Promise<void>;
  onToggleCamera: () => void | Promise<void>;
  onFlipCamera: () => void | Promise<void>;
  onDisconnect: () => void;
}

export const CallControls = ({
  microphoneEnabled,
  cameraEnabled,
  isVideoCall,
  speakerEnabled,
  disabled,
  onToggleSpeaker,
  onToggleMicrophone,
  onToggleCamera,
  onFlipCamera,
  onDisconnect,
}: CallControlsProps) =>
  !isVideoCall ? (
    <View
      style={{
        width: "100%",
        flexDirection: "row",
        justifyContent: "space-around",
        alignItems: "flex-start",
        paddingHorizontal: 16,
      }}
    >
      <View className="items-center gap-3">
        <ControlButton
          icon={speakerEnabled ? "volume-high" : "volume-medium"}
          label={speakerEnabled ? "Tắt loa ngoài" : "Bật loa ngoài"}
          selected={speakerEnabled}
          light={speakerEnabled}
          disabled={disabled}
          large
          onPress={onToggleSpeaker}
        />
        <Text className="text-sm text-gray-300">Loa</Text>
      </View>
      <View className="items-center gap-3">
        <ControlButton
          icon={microphoneEnabled ? "mic" : "mic-off"}
          label={microphoneEnabled ? "Tắt tiếng" : "Bật tiếng"}
          selected={!microphoneEnabled}
          light={microphoneEnabled}
          disabled={disabled}
          large
          onPress={onToggleMicrophone}
        />
        <Text className="text-sm text-gray-300">
          {microphoneEnabled ? "Tắt tiếng" : "Bật tiếng"}
        </Text>
      </View>
      <View className="items-center gap-3">
        <ControlButton
          icon="call"
          label="Kết thúc cuộc gọi"
          destructive
          large
          onPress={onDisconnect}
        />
        <Text className="text-sm text-gray-300">Kết thúc</Text>
      </View>
    </View>
  ) : (
    <View className="flex-row items-center justify-center gap-3 rounded-full border border-white/10 bg-slate-950/70 px-3 py-3 shadow-xl shadow-black/50">
      <ControlButton
        icon={speakerEnabled ? "volume-high" : "volume-medium"}
        label={speakerEnabled ? "Tắt loa ngoài" : "Bật loa ngoài"}
        selected={speakerEnabled}
        light={speakerEnabled}
        disabled={disabled}
        onPress={onToggleSpeaker}
      />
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
