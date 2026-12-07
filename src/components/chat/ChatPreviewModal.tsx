import { useTranslation } from "../../i18n/useTranslation";
import { View, Text, Modal, FlatList, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AvatarImage } from "../ui/AvatarImage";

export interface ChatPreviewModalProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  messages: Array<{
    id: string;
    sender: string;
    content: string;
    isMe: boolean;
    avatar?: string;
  }>;
}

export function ChatPreviewModal({
  visible,
  onClose,
  title,
  messages,
}: ChatPreviewModalProps) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <Modal
      transparent={true}
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "#00000099",
        }}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={onClose}
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 24,
          }}
        >
          <TouchableOpacity
            activeOpacity={1}
            style={{ width: "100%", alignItems: "center" }}
          >
            {/* Preview Window (Floating Messages Container with Border) */}
            <View className="mb-6 w-[90%] max-h-[55vh] rounded-[32px] overflow-hidden bg-slate-50 shadow-2xl">
              <FlatList
                data={[...messages].reverse()}
                inverted
                scrollEnabled={false}
                showsVerticalScrollIndicator={false}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ padding: 16 }}
                renderItem={({ item: msg, index }) => {
                  const isLastRead = index === 0; // The newest message is index 0. The divider goes above it (which visually is below the older messages).
                  return (
                    <View className="gap-2.5 w-full mb-2.5">
                      {isLastRead && messages.length > 1 && (
                        <View className="flex-row items-center my-2 opacity-80">
                          <View className="h-[1px] flex-1 bg-slate-300" />
                          <Text className="text-[11px] font-medium text-slate-500 mx-3">
                            {t("chat.newMessage")}
                          </Text>
                          <View className="h-[1px] flex-1 bg-slate-300" />
                        </View>
                      )}
                      <View
                        className={`flex-row ${msg.isMe ? "justify-end" : "justify-start"} items-end w-full`}
                      >
                        {!msg.isMe && (
                          <View className="mr-2 mb-1 h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-[#f2f2f7]">
                            <AvatarImage
                              uri={msg.avatar}
                              fallback={
                                <Ionicons
                                  name="person"
                                  size={20}
                                  color="#d1d1d6"
                                />
                              }
                            />
                          </View>
                        )}
                        <View
                          className={`max-w-[75%] px-4 py-2.5 rounded-3xl ${
                            msg.isMe
                              ? "bg-lime-500 rounded-br-sm"
                              : "bg-white rounded-bl-sm"
                          } shadow-sm`}
                        >
                          {!msg.isMe && (
                            <Text className="text-[11px] font-bold text-slate-400 mb-1">
                              {msg.sender}
                            </Text>
                          )}
                          <Text
                            className={`text-[15px] ${msg.isMe ? "text-white font-medium" : "text-slate-800"}`}
                          >
                            {msg.content}
                          </Text>
                        </View>
                      </View>
                    </View>
                  );
                }}
              />
            </View>

            {/* Context Menu Actions (Dark Theme) */}
            {/* <View className="bg-zinc-800/95 rounded-2xl overflow-hidden w-full shadow-2xl">
              <MenuOption icon="checkmark-circle-outline" text="Đánh dấu là đã đọc" onPress={onClose} />
              <View className="h-[0.5px] bg-white/10" />
              <MenuOption icon="pin-outline" text="Ghim" onPress={onClose} />
              <View className="h-[0.5px] bg-white/10" />
              <MenuOption icon="notifications-off-outline" text="Tắt thông báo" onPress={onClose} />
              <View className="h-[0.5px] bg-white/10" />
              <MenuOption icon="eye-off-outline" text="Bỏ qua" onPress={onClose} />
              <View className="h-[0.5px] bg-white/10" />
              <MenuOption icon="archive-outline" text="Lưu trữ" onPress={onClose} />
              <View className="h-[0.5px] bg-white/10" />
              <MenuOption
                icon="log-out-outline"
                text="Rời khỏi đoạn chat"
                onPress={onClose}
                isDestructive
              />
            </View> */}
          </TouchableOpacity>
        </TouchableOpacity>
      </View>
    </Modal>
  );
}

function MenuOption({
  icon,
  text,
  onPress,
  isDestructive = false,
}: {
  icon: any;
  text: string;
  onPress: () => void;
  isDestructive?: boolean;
}) {
  return (
    <TouchableOpacity
      className="flex-row items-center justify-between px-5 py-3.5 active:bg-white/10"
      onPress={onPress}
    >
      <Text
        className={`text-[15px] font-medium ${isDestructive ? "text-[#FF453A]" : "text-white"}`}
      >
        {text}
      </Text>
      <Ionicons
        name={icon}
        size={22}
        color={isDestructive ? "#FF453A" : "#E5E7EB"}
      />
    </TouchableOpacity>
  );
}
