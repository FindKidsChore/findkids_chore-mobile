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
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { Pressable } from "react-native";

const AudioMessage = ({ url, isMe }: { url: string; isMe: boolean }) => {
  // Bọc url vào trong object { uri: ... } để React Native hiểu đây có thể là Remote URL (CloudFront) hoặc Local URI (file://)
  const player = useAudioPlayer(url ? { uri: url } : null);
  const status = useAudioPlayerStatus(player);

  const duration = Math.max(0, status?.duration || 0);
  const currentTime = Math.max(0, status?.currentTime || 0);
  const progress = duration > 0 ? currentTime / duration : 0;
  const bars = [3, 5, 4, 2, 6, 4, 3, 2, 5, 3];

  const togglePlay = async () => {
    if (!player) return;
    if (player.playing) {
      player.pause();
    } else {
      // Nếu đã chạy hết (hoặc gần hết), tua lại từ đầu
      if (duration > 0 && currentTime >= duration - 0.1) {
        await player.seekTo(0);
      }
      player.play();
    }
  };

  const formatTime = (seconds: number) => {
    const s = Math.floor(seconds || 0);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return `${m}:${rem.toString().padStart(2, "0")}`;
  };

  return (
    <View className="flex-row items-center justify-between min-w-[140px]">
      <Pressable onPress={togglePlay}>
        <Ionicons
          name={player?.playing ? "pause" : "play"}
          size={20}
          color={isMe ? "white" : Colors.parent.primary}
          className={`mr-2 bg-${isMe ? "white/20" : "slate-100"} rounded-full p-2`}
        />
      </Pressable>
      <View className="flex-row items-center mx-2 gap-[2px] flex-1 h-6">
        {bars.map((h, i) => {
          const isPassed = i / bars.length <= progress;
          let bgColor = isPassed
            ? isMe
              ? "bg-white"
              : "bg-lime-500"
            : isMe
              ? "bg-white/40"
              : "bg-slate-300";

          return (
            <View
              key={i}
              className={`w-[3px] rounded-full ${bgColor}`}
              style={{ height: h * 3 }}
            />
          );
        })}
      </View>
      <Text
        className={`font-bold text-xs ml-2 ${isMe ? "text-white" : "text-slate-800"}`}
      >
        {formatTime(currentTime > 0 ? currentTime : duration)}
      </Text>
    </View>
  );
};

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
  isRead?: boolean;
  readByAvatars?: string[];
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
    <View className={isLast ? "mb-4" : "mb-1"}>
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
        className={`flex-row ${msg.isMe ? "justify-end" : "justify-start"} items-end px-2`}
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
              ? `bg-lime-500/50 ${isLast ? "rounded-br-sm" : ""}`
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
            <AudioMessage url={msg.content} isMe={msg.isMe} />
          ) : (
            <Text className="text-[15px] text-slate-800 font-medium">
              {msg.content}
            </Text>
          )}
          <View className="flex-row items-center justify-end mt-1 gap-1">
            <Text className="text-[10px] text-slate-600">{msg.timestamp}</Text>
            {msg.isMe && (
              <Ionicons
                name={msg.isRead ? "checkmark-done" : "checkmark"}
                size={14}
                color={Colors.parent.primary}
              />
            )}
          </View>
        </View>
      </Animated.View>

      {/* Hiển thị Avatar Seen (Read Receipts) - thả xuống dòng tin nhắn */}
      {msg.isMe && msg.readByAvatars && msg.readByAvatars.length > 0 && (
        <View className="flex-row justify-end px-2 mt-0.5 gap-[2px]">
          {msg.readByAvatars.map((url, i) => (
            <Image
              key={i}
              source={{ uri: url }}
              className="w-[18px] h-[18px] rounded-full bg-slate-200 border border-white"
            />
          ))}
        </View>
      )}
    </View>
  );
};
