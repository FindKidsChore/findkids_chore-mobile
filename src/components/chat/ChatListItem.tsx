import { useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import { ChatPreviewModal } from "./ChatPreviewModal";
import { AvatarImage } from "../ui/AvatarImage";
import { useKidPetBlock } from "../pet-streak/KidPetContext";

export interface ChatListItemProps {
  id: string;
  name: string;
  avatarUrl?: string;
  isOnline?: boolean;
  lastMessage?: string;
  time?: string;
  type?: "text" | "voice";
  voiceDuration?: string;
  unreadCount?: number;
  onCall?: () => void;
  isCallDisabled?: boolean;
}

export function ChatListItem({
  name,
  avatarUrl,
  isOnline = false,
  lastMessage,
  time,
  type = "text",
  voiceDuration,
  unreadCount = 0,
  onCall,
  isCallDisabled = false,
}: ChatListItemProps) {
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);
  useKidPetBlock(isPreviewVisible);
  const [isPlaying, setIsPlaying] = useState(false);

  const mockMessages = [
    {
      id: "1",
      sender: name,
      content: "Nay ở trường có gì vui không con?",
      isMe: false,
      avatar: avatarUrl,
    },
    {
      id: "2",
      sender: "Con",
      content: "Dạ hôm nay con được điểm 10 môn Toán ạ!",
      isMe: true,
    },
    {
      id: "3",
      sender: name,
      content:
        type === "text" && lastMessage
          ? lastMessage
          : "Nhớ làm việc nhà nhé, yêu con!",
      isMe: false,
      avatar: avatarUrl,
    },
  ];

  return (
    <TouchableOpacity
      haptic={false}
      onLongPress={() => setIsPreviewVisible(true)}
      delayLongPress={300}
      className="flex-row items-center bg-white rounded-3xl p-3 mb-4 shadow-sm border border-slate-100"
      activeOpacity={0.7}
    >
      {/* Avatar Section */}
      <View className="relative mr-4">
        <View style={styles.avatarPlaceholder}>
          <AvatarImage
            uri={avatarUrl}
            fallback={<Ionicons name="person" size={20} color="#d1d1d6" />}
          />
        </View>
        {isOnline && (
          <View className="absolute bottom-0 right-0 w-4 h-4 bg-lime-500 rounded-full border-2 border-white" />
        )}
      </View>

      {/* Content Section */}
      <View className="flex-1 min-w-0 justify-center">
        <View className="flex-row items-center justify-between mb-1">
          <Text
            className="flex-1 text-xl font-bold text-slate-800"
            numberOfLines={2}
          >
            {name}
          </Text>
          {/* <Text className="text-sm text-slate-500 font-medium">{time}</Text> */}
        </View>

        {/* {type === "text" ? (
          <Text
            className={`text-base ${unreadCount > 0 ? "text-slate-800 font-bold" : "text-slate-500"}`}
            numberOfLines={1}
          >
            {lastMessage}
          </Text>
        ) : (
          <View className="flex-row items-center">
            <Ionicons name="mic" size={18} color="#0EA5E9" className="mr-1" />
            <Text className="text-base font-medium text-sky-500 mr-2">
              Tin nhắn thoại mới
            </Text>
            <Text className="text-sm text-slate-400">({voiceDuration})</Text>
          </View>
        )} */}

        {/* Voice Play UI if type is voice */}
        {/* {type === "voice" && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => setIsPlaying(!isPlaying)}
            className="flex-row items-center mt-2 bg-slate-50 rounded-full p-2 border border-slate-100"
          >
            <View className="w-8 h-8 rounded-full bg-teal-700 items-center justify-center mr-2">
              <Ionicons
                name={isPlaying ? "pause" : "play"}
                size={16}
                color="white"
                style={{ marginLeft: isPlaying ? 0 : 2 }}
              />
            </View>
            <View className="flex-row items-center flex-1 gap-1">
              <View
                className={`w-1 h-3 rounded-full ${isPlaying ? "bg-teal-500" : "bg-teal-700"}`}
              />
              <View
                className={`w-1 h-4 rounded-full ${isPlaying ? "bg-teal-400" : "bg-teal-700"}`}
              />
              <View
                className={`w-1 h-5 rounded-full ${isPlaying ? "bg-teal-500" : "bg-teal-700"}`}
              />
              <View
                className={`w-1 h-4 rounded-full ${isPlaying ? "bg-teal-600" : "bg-teal-600"}`}
              />
              <View
                className={`w-1 h-3 rounded-full ${isPlaying ? "bg-teal-700" : "bg-teal-500"}`}
              />
              <View
                className={`w-1 h-2 rounded-full ${isPlaying ? "bg-teal-600" : "bg-slate-300"}`}
              />
              <View
                className={`w-1 h-2 rounded-full ${isPlaying ? "bg-teal-500" : "bg-slate-300"}`}
              />
            </View>
            <Text className="text-sm text-slate-500 font-medium mr-2">
              {voiceDuration}
            </Text>
            <Ionicons name="musical-notes" size={14} color="#94A3B8" />
          </TouchableOpacity>
        )} */}
      </View>

      {/* Right Action / Badges Section */}
      <View className="ml-2 items-center justify-center">
        {unreadCount > 0 && (
          <View className="w-6 h-6 rounded-full bg-amber-500 items-center justify-center mb-1 absolute -top-4 right-0 z-10">
            <Text className="text-white text-sm font-bold">{unreadCount}</Text>
          </View>
        )}

        <TouchableOpacity
          className="w-12 h-12 rounded-full bg-lime-500 items-center justify-center shadow-sm"
          accessibilityRole="button"
          accessibilityLabel={`Gọi thoại cho ${name}`}
          accessibilityState={{ disabled: isCallDisabled }}
          disabled={isCallDisabled}
          onPress={(event) => {
            event.stopPropagation();
            onCall?.();
          }}
        >
          <Ionicons name="call" size={22} color="white" />
        </TouchableOpacity>
      </View>

      <ChatPreviewModal
        visible={isPreviewVisible}
        onClose={() => setIsPreviewVisible(false)}
        title={name}
        messages={mockMessages}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  avatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#f2f2f7",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
});
