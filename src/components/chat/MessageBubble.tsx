import { useEffect } from "react";
import { View, Text, Image } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../../constants/Colors";

export interface Message {
  id: string;
  sender: string;
  content: string;
  isMe: boolean;
  avatar?: string;
  timestamp: string;
  type?: "text" | "audio";
  duration?: string;
  isNew?: boolean;
  isFirstInGroup?: boolean;
  isLastInGroup?: boolean;
  createdAt?: string;
  timeDivider?: string;
}

export const MessageBubble = ({
  msg,
  isGroup,
}: {
  msg: Message;
  isGroup: boolean;
}) => {
  const scale = useSharedValue(msg.isNew ? 0 : 1);

  useEffect(() => {
    if (msg.isNew) {
      scale.value = withTiming(1, {
        duration: 250,
        easing: Easing.out(Easing.ease),
      });
    }
  }, [msg.isNew]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
    };
  });

  const isFirst = msg.isFirstInGroup !== false;
  const isLast = msg.isLastInGroup !== false;

  return (
    <View>
      {msg.timeDivider && (
        <View className="items-center mt-6 mb-4">
          <Text className="text-[13px] font-medium text-slate-400">
            {msg.timeDivider}
          </Text>
        </View>
      )}
      <Animated.View
        style={[
          animatedStyle,
          { transformOrigin: msg.isMe ? "bottom right" : "bottom left" },
        ]}
        className={`flex-row ${msg.isMe ? "justify-end" : "justify-start"} items-end px-2 ${isLast ? "mb-4" : "mb-1"}`}
      >
        {!msg.isMe &&
          (isLast ? (
            <Image
              source={{
                uri:
                  msg.avatar ||
                  "https://i.pravatar.cc/100?img=" + parseInt(msg.id) * 3,
              }}
              className="w-8 h-8 rounded-full mr-2 mb-1 bg-slate-200"
            />
          ) : (
            <View className="w-8 mr-2" /> // placeholder để căn chỉnh
          ))}
        <View
          className={`max-w-[75%] px-4 py-3 rounded-3xl ${
            msg.isMe
              ? `bg-lime-500 ${isLast ? "rounded-br-sm" : ""}`
              : `bg-white border border-slate-100 ${isLast ? "rounded-bl-sm" : ""}`
          }`}
          style={
            !msg.isMe
              ? {
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.05,
                  shadowRadius: 2,
                  elevation: 1,
                }
              : {}
          }
        >
          {!msg.isMe && isGroup && isFirst && (
            <Text className="text-[12px] font-bold text-slate-400 mb-1">
              {msg.sender}
            </Text>
          )}
          {msg.type === "audio" ? (
            <View className="flex-row items-center justify-between min-w-[140px]">
              <Ionicons
                name="play"
                size={20}
                color={msg.isMe ? "white" : Colors.parent.primary}
                className={`mr-2 bg-${msg.isMe ? "white/20" : "slate-100"} rounded-full p-2`}
              />
              <View className="flex-row items-center mx-2 gap-[2px] flex-1 h-6">
                {[3, 5, 4, 2, 6, 4, 3, 2, 5, 3].map((h, i) => (
                  <View
                    key={i}
                    className={`w-[3px] rounded-full ${msg.isMe ? "bg-white/80" : "bg-slate-300"}`}
                    style={{ height: h * 3 }}
                  />
                ))}
              </View>
              <Text
                className={`font-bold text-xs ml-2 ${msg.isMe ? "text-white" : "text-slate-800"}`}
              >
                {msg.duration || "0:04"}
              </Text>
            </View>
          ) : (
            <Text
              className={`text-[15px] ${msg.isMe ? "text-white font-medium" : "text-slate-800"}`}
            >
              {msg.content}
            </Text>
          )}
          <Text
            className={`text-[10px] mt-1 text-right ${msg.isMe ? "text-white/70" : "text-slate-400"}`}
          >
            {msg.timestamp}
          </Text>
        </View>
      </Animated.View>
    </View>
  );
};
