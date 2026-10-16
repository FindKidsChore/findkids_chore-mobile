import { Image, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useEffect } from "react";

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
        className="h-36 w-36 items-center justify-center overflow-hidden rounded-full border border-lime-200/30 bg-lime-300/15 shadow-lg shadow-lime-300/20"
      >
        {avatarUrl ? (
          <Image
            source={{ uri: avatarUrl }}
            accessibilityLabel={`Ảnh đại diện của ${name}`}
            className="h-full w-full"
            resizeMode="cover"
          />
        ) : (
          <Ionicons name="person" size={76} color="#D9F99D" />
        )}
      </Animated.View>
      <Text className="mt-7 max-w-72 text-center text-3xl font-bold text-slate-50">
        {name}
      </Text>
    </View>
  );
};
