import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useEffect } from "react";
import { AvatarImage } from "../ui/AvatarImage";

interface ParticipantAvatarProps {
  name: string;
  avatarUrl?: string;
  isRinging: boolean;
}

export const ParticipantAvatar = ({
  name,
  avatarUrl,
  isRinging,
}: ParticipantAvatarProps) => {
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = isRinging
      ? withRepeat(
          withSequence(
            withTiming(1.06, { duration: 700 }),
            withTiming(1, { duration: 700 }),
          ),
          -1,
          true,
        )
      : withTiming(1);
  }, [isRinging, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View className="items-center">
      <Animated.View
        style={animatedStyle}
        className="h-48 w-48 items-center justify-center overflow-hidden rounded-full border border-white/20 bg-white/10"
      >
        <AvatarImage
          uri={avatarUrl}
          label={`Ảnh đại diện của ${name}`}
          fallback={<Ionicons name="person" size={82} color="#E5E7EB" />}
        />
      </Animated.View>
      <Text className="mt-8 max-w-72 text-center text-3xl font-semibold text-white">
        {name}
      </Text>
    </View>
  );
};
