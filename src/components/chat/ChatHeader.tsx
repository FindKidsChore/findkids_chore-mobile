import { View, Text, TouchableOpacity, Image } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { EdgeInsets } from "react-native-safe-area-context";

interface ChatHeaderProps {
  chatName: string;
  chatAvatar?: string;
  isGroup: boolean;
  insets: EdgeInsets;
  onCall?: (type: "AUDIO" | "VIDEO") => void;
}

export const ChatHeader = ({
  chatName,
  chatAvatar,
  isGroup,
  insets,
  onCall,
}: ChatHeaderProps) => {
  const router = useRouter();

  return (
    <View
      className="flex-row items-center justify-between bg-white px-4 py-3 z-10 border-b border-slate-100"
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
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="chevron-back" size={28} color="#334155" />
        </TouchableOpacity>

        {isGroup ? (
          // Group Avatar
          <View className="flex-row items-center flex-1">
            <View className="flex-row mr-3">
              {[
                "https://i.pravatar.cc/100?img=11",
                "https://i.pravatar.cc/100?img=5",
                "https://i.pravatar.cc/100?img=68",
              ].map((img, i) => (
                <Image
                  key={i}
                  source={{ uri: img }}
                  className="w-10 h-10 rounded-full border-2 border-white bg-slate-200"
                  style={{ marginLeft: i === 0 ? 0 : -15 }}
                />
              ))}
            </View>
            <View className="flex-1">
              <Text
                className="text-lg font-bold text-slate-800"
                numberOfLines={1}
              >
                {chatName}
              </Text>
              <Text className="text-xs text-slate-500 font-medium">
                5 thành viên đang quây quần
              </Text>
            </View>
          </View>
        ) : (
          // Individual Avatar
          <View className="flex-row items-center flex-1">
            <View className="relative mr-3">
              <Image
                source={{ uri: chatAvatar || "https://i.pravatar.cc/150" }}
                className="w-10 h-10 rounded-full bg-slate-200"
              />
              <View className="absolute bottom-0 right-0 w-3 h-3 bg-lime-500 rounded-full border-2 border-white" />
            </View>
            <View className="flex-1">
              <Text
                className="text-lg font-bold text-slate-800"
                numberOfLines={1}
              >
                {chatName}
              </Text>
              <Text className="text-xs text-lime-600 font-medium">
                Đang hoạt động
              </Text>
            </View>
          </View>
        )}
      </View>

      <View className="flex-row items-center gap-4">
        <TouchableOpacity onPress={() => onCall?.("AUDIO")}>
          <Ionicons name="call-outline" size={24} color="#65A30D" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onCall?.("VIDEO")}>
          <Ionicons name="videocam-outline" size={26} color="#65A30D" />
        </TouchableOpacity>
      </View>
    </View>
  );
};
