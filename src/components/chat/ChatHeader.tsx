import {
  View,
  Text,
  TouchableOpacity,
  Image,
  useColorScheme,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { EdgeInsets } from "react-native-safe-area-context";

interface ChatHeaderProps {
  chatName: string;
  chatAvatar?: string;
  isGroup: boolean;
  insets: EdgeInsets;
  onCall?: (type: "AUDIO" | "VIDEO") => void;
  isCallDisabled?: boolean;
  onOpenCallHistory?: () => void;
}

export const ChatHeader = ({
  chatName,
  chatAvatar,
  isGroup,
  insets,
  onCall,
  isCallDisabled,
  onOpenCallHistory,
}: ChatHeaderProps) => {
  const router = useRouter();
  const isDark = useColorScheme() === "dark";
  const foregroundColor = isDark ? "#E2E8F0" : "#334155";
  const accentColor = isCallDisabled ? "#94A3B8" : "#65A30D";

  return (
    <View
      className={`z-10 flex-row items-center justify-between border-b px-4 py-3 ${isDark ? "border-slate-700 bg-slate-900" : "border-slate-100 bg-white"}`}
      style={{
        paddingTop: insets.top > 0 ? insets.top + 10 : 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
      }}
    >
      <View className="flex-row items-center flex-1">
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
          onPress={() => router.back()}
          className="mr-1 h-12 w-12 items-center justify-center"
        >
          <Ionicons name="chevron-back" size={28} color={foregroundColor} />
        </TouchableOpacity>

        {isGroup ? (
          // Group Avatar
          <View className="flex-row items-center flex-1">
            <View
              className={`mr-3 h-10 w-10 items-center justify-center rounded-full ${isDark ? "bg-slate-700" : "bg-lime-100"}`}
            >
              <Ionicons
                name="people"
                size={22}
                color={isDark ? "#D9F99D" : "#65A30D"}
              />
            </View>
            <View className="flex-1">
              <Text
                className={`text-lg font-bold ${isDark ? "text-slate-100" : "text-slate-800"}`}
                numberOfLines={1}
              >
                {chatName}
              </Text>
              <Text
                className={`text-xs font-medium ${isDark ? "text-slate-400" : "text-slate-500"}`}
              >
                Nhóm gia đình
              </Text>
            </View>
          </View>
        ) : (
          // Individual Avatar
          <View className="flex-row items-center flex-1">
            <View className="relative mr-3">
              {chatAvatar ? (
                <Image
                  source={{ uri: chatAvatar }}
                  className="h-10 w-10 rounded-full bg-slate-200"
                />
              ) : (
                <View
                  className={`h-10 w-10 items-center justify-center rounded-full ${isDark ? "bg-slate-700" : "bg-slate-200"}`}
                >
                  <Ionicons name="person" size={21} color={foregroundColor} />
                </View>
              )}
              <View className="absolute bottom-0 right-0 w-3 h-3 bg-lime-500 rounded-full border-2 border-white" />
            </View>
            <View className="flex-1">
              <Text
                className={`text-lg font-bold ${isDark ? "text-slate-100" : "text-slate-800"}`}
                numberOfLines={1}
              >
                {chatName}
              </Text>
              <Text
                className={`text-xs font-medium ${isDark ? "text-lime-300" : "text-lime-600"}`}
              >
                Thành viên gia đình
              </Text>
            </View>
          </View>
        )}
      </View>

      <View className="flex-row items-center gap-1">
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Mở lịch sử cuộc gọi"
          onPress={onOpenCallHistory}
          className="h-12 w-12 items-center justify-center"
        >
          <Ionicons name="time-outline" size={24} color={foregroundColor} />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Bắt đầu cuộc gọi thoại"
          accessibilityState={{ disabled: isCallDisabled }}
          disabled={isCallDisabled}
          onPress={() => onCall?.("AUDIO")}
          className="h-12 w-12 items-center justify-center"
        >
          <Ionicons name="call-outline" size={24} color={accentColor} />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Bắt đầu cuộc gọi video"
          accessibilityState={{ disabled: isCallDisabled }}
          disabled={isCallDisabled}
          onPress={() => onCall?.("VIDEO")}
          className="h-12 w-12 items-center justify-center"
        >
          <Ionicons name="videocam-outline" size={26} color={accentColor} />
        </TouchableOpacity>
      </View>
    </View>
  );
};
