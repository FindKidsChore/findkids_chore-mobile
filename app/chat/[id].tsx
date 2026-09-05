import { useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  Image,
  LayoutAnimation,
  Pressable,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import LottieView from "lottie-react-native";
import { useQueryClient } from "@tanstack/react-query";
import { Colors } from "../../src/constants/Colors";
import { useAuthStore, APP_ROLES } from "../../src/store/useAuthStore";
import {
  useChatControllerGetMessages,
  useChatControllerSendMessage,
  getChatControllerGetMessagesQueryKey,
} from "../../src/api/chat/chat";
import { ActivityIndicator } from "react-native";
import { useMemo } from "react";

interface Message {
  id: string;
  sender: string;
  content: string;
  isMe: boolean;
  avatar?: string;
  timestamp: string;
  type?: "text" | "audio";
  duration?: string;
}

export default function ChatRoomScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams();

  const chatId = params.id as string;
  const chatName = (params.name as string) || "Chat";
  const chatAvatar = params.avatar as string;
  const isGroup = params.isGroup === "true";

  const [message, setMessage] = useState("");
  const [isMenuExpanded, setIsMenuExpanded] = useState(false);
  const { role, userId } = useAuthStore();
  const [isAudioMode, setIsAudioMode] = useState(role === APP_ROLES.KID);
  const [isRecording, setIsRecording] = useState(false);

  const toggleMenu = (expanded: boolean) => {
    LayoutAnimation.configureNext({
      duration: 350,
      create: { type: "easeInEaseOut", property: "opacity" },
      update: { type: "spring", springDamping: 0.8 },
      delete: { type: "easeInEaseOut", property: "opacity" },
    });
    setIsMenuExpanded(expanded);
  };

  const queryClient = useQueryClient();
  const { data: messagesResponse, isLoading } = useChatControllerGetMessages(
    chatId,
    undefined,
    {
      query: {
        enabled: !!chatId,
      },
    },
  );

  const { mutate: sendMessageAPI } = useChatControllerSendMessage();

  const messages: Message[] = useMemo(() => {
    if (!messagesResponse) return [];

    // Safely extract the messages array (backend returns { messages, lastKey } despite swagger typing)
    const rawMessages = Array.isArray(messagesResponse)
      ? messagesResponse
      : (messagesResponse as any).messages;

    if (!Array.isArray(rawMessages)) return [];

    return rawMessages.map((msg: any) => ({
      id: msg.messageId,
      sender: msg.senderId === userId ? "Mình" : chatName,
      content: msg.content,
      isMe: msg.senderId === userId,
      timestamp: new Date(msg.createdAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      type: (msg.type?.toLowerCase() as any) || "text",
    }));
  }, [messagesResponse, userId, chatName]);

  const handleSend = () => {
    if (!message.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    sendMessageAPI(
      {
        threadId: chatId,
        data: {
          type: "TEXT",
          content: message.trim(),
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getChatControllerGetMessagesQueryKey(chatId),
          });
        },
      },
    );

    setMessage("");
  };

  const handleSendHeart = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    sendMessageAPI(
      {
        threadId: chatId,
        data: {
          type: "TEXT",
          content: "❤️",
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({
            queryKey: getChatControllerGetMessagesQueryKey(chatId),
          });
        },
      },
    );
  };

  const handleSendAudio = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setIsRecording(false);
    // TODO: Implement actual audio upload
  };

  const renderHeader = () => (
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
        <TouchableOpacity>
          <Ionicons name="call-outline" size={24} color="#65A30D" />
        </TouchableOpacity>
        <TouchableOpacity>
          <Ionicons name="videocam-outline" size={26} color="#65A30D" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-slate-50"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {renderHeader()}

      <FlatList
        data={[...messages].reverse()}
        inverted
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{
          padding: 16,
          flexGrow: 1,
          justifyContent: "flex-start",
        }}
        ListEmptyComponent={
          !isLoading ? (
            <View
              className="flex-1 items-center justify-center pt-20"
              style={{ transform: [{ scaleY: -1 }] }}
            >
              <LottieView
                source={require("../../assets/lottie/hand-wave.json")}
                autoPlay
                loop
                style={{
                  width: 200,
                  height: 200,
                  transform: [{ rotate: "-45deg" }],
                }}
              />
              <Text className="text-gray-500 mt-4 font-medium text-center">
                Chưa có tin nhắn nào
              </Text>
              <Text className="text-gray-400 mt-1 text-sm text-center">
                Hãy vẫy tay chào nhé!
              </Text>
            </View>
          ) : (
            <View
              className="flex-1 items-center justify-center pt-20"
              style={{ transform: [{ scaleY: -1 }] }}
            >
              <ActivityIndicator size="large" color="#84cc16" />
            </View>
          )
        }
        renderItem={({ item: msg }) => (
          <View
            className={`flex-row ${msg.isMe ? "justify-end" : "justify-start"} items-end w-full mb-3`}
          >
            {!msg.isMe && (
              <Image
                source={{
                  uri:
                    msg.avatar ||
                    "https://i.pravatar.cc/100?img=" + parseInt(msg.id) * 3,
                }}
                className="w-8 h-8 rounded-full mr-2 mb-1 bg-slate-200"
              />
            )}
            <View
              className={`max-w-[75%] px-4 py-3 rounded-3xl ${
                msg.isMe
                  ? "bg-lime-500 rounded-br-sm"
                  : "bg-white rounded-bl-sm border border-slate-100"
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
              {!msg.isMe && isGroup && (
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
          </View>
        )}
      />

      <View
        className={`flex-row items-end bg-white border-t border-slate-100 ${isAudioMode ? "py-3 px-2" : "px-3 py-2"}`}
        style={{ paddingBottom: insets.bottom > 0 ? insets.bottom + 10 : 20 }}
      >
        {isAudioMode ? (
          /* ================================== */
          /* AUDIO MODE FOOTER (KID-FRIENDLY)   */
          /* ================================== */
          <View className="flex-row items-center justify-between w-full gap-2">
            {/* Camera */}
            <Pressable
              onPress={() =>
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
              }
              className="items-center justify-center bg-[#FFF7ED] border-[3px] border-[#F97316] rounded-full w-[70px] h-[70px]"
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            >
              <Ionicons name="camera" size={30} color="#F97316" />
            </Pressable>

            {/* Mic / Hold to Talk */}
            <Pressable
              onPressIn={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                setIsRecording(true);
              }}
              onPressOut={handleSendAudio}
              className={`flex-1 border-[4px] rounded-full h-[75px] flex-row items-center justify-center ${
                isRecording
                  ? "bg-red-500 border-red-100"
                  : "bg-[#84CC16] border-[#ECFDF5]"
              }`}
              style={({ pressed }) => ({
                opacity: pressed ? 0.9 : 1,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 4,
                elevation: 2,
              })}
            >
              <View className="flex-row items-center justify-center w-full px-2">
                <Ionicons
                  name={isRecording ? "radio-button-on" : "mic"}
                  size={32}
                  color={isRecording ? "white" : "#D9F99D"}
                  className="mr-2"
                />
                <View className="items-start ml-2">
                  <Text className="text-white font-black text-[17px]">
                    {isRecording ? "ĐANG THU ÂM..." : "BẤM GIỮ ĐỂ NÓI"}
                  </Text>
                  {/* <Text className="text-white/90 font-medium text-[11px]">
                    {isRecording ? "Thả ngón tay để gửi" : `🎤 Nói chuyện với ${chatName.split(' ')[0]}`}
                  </Text> */}
                </View>
              </View>
            </Pressable>

            {/* Switch to Text */}
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                LayoutAnimation.configureNext(
                  LayoutAnimation.Presets.easeInEaseOut,
                );
                setIsAudioMode(false);
              }}
              className="items-center justify-center bg-[#F0FDF4] border-[3px] border-[#84CC16] rounded-full w-[70px] h-[70px]"
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            >
              <Ionicons name="keypad" size={28} color="#84CC16" />
            </Pressable>
          </View>
        ) : (
          /* ================================== */
          /* TEXT MODE FOOTER                   */
          /* ================================== */
          <>
            {/* Left Menu */}
            {isMenuExpanded ? (
              <View className="flex-row items-center mr-3 mb-2 gap-3">
                <Pressable
                  onPress={() =>
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
                  }
                  style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
                >
                  <View
                    className="w-6 h-6 rounded-full items-center justify-center"
                    style={{ backgroundColor: Colors.parent.primary }}
                  >
                    <Ionicons name="add" size={18} color="white" />
                  </View>
                </Pressable>
                <Pressable
                  onPress={() =>
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
                  }
                  style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
                >
                  <Ionicons
                    name="camera"
                    size={26}
                    color={Colors.parent.primary}
                  />
                </Pressable>
                <Pressable
                  onPress={() =>
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
                  }
                  style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
                >
                  <Ionicons
                    name="image"
                    size={24}
                    color={Colors.parent.primary}
                  />
                </Pressable>
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    LayoutAnimation.configureNext(
                      LayoutAnimation.Presets.easeInEaseOut,
                    );
                    setIsAudioMode(true);
                  }}
                  style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
                >
                  <Ionicons
                    name="mic"
                    size={24}
                    color={Colors.parent.primary}
                  />
                </Pressable>
              </View>
            ) : (
              <View className="flex-row items-center mr-3 mb-2 gap-3">
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    toggleMenu(true);
                  }}
                  style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
                >
                  <Ionicons
                    name="chevron-forward"
                    size={28}
                    color={Colors.parent.primary}
                  />
                </Pressable>
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    LayoutAnimation.configureNext(
                      LayoutAnimation.Presets.easeInEaseOut,
                    );
                    setIsAudioMode(true);
                  }}
                  style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
                >
                  <Ionicons
                    name="mic"
                    size={24}
                    color={Colors.parent.primary}
                  />
                </Pressable>
              </View>
            )}

            {/* Input Bar */}
            <View className="flex-1 flex-row items-center bg-slate-100 rounded-3xl px-4 py-2 mr-3 min-h-[40px] max-h-[120px]">
              <TextInput
                className="flex-1 text-[16px] text-slate-800 p-0 m-0 leading-5"
                placeholder="Nhắn tin..."
                placeholderTextColor="#94A3B8"
                multiline
                value={message}
                onChangeText={(text) => {
                  setMessage(text);
                  if (isMenuExpanded) {
                    toggleMenu(false);
                  }
                }}
                onFocus={() => {
                  if (isMenuExpanded) {
                    toggleMenu(false);
                  }
                }}
              />
              <Pressable
                onPress={() =>
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
                }
                className="ml-2"
                style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
              >
                <Ionicons
                  name="happy"
                  size={24}
                  color={Colors.parent.primary}
                />
              </Pressable>
            </View>

            {/* Right Action */}
            <View className="mb-2 justify-center items-center">
              {message.trim().length > 0 ? (
                <Pressable
                  onPress={handleSend}
                  style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
                >
                  <Ionicons
                    name="send"
                    size={24}
                    color={Colors.parent.primary}
                  />
                </Pressable>
              ) : (
                <Pressable
                  onPress={handleSendHeart}
                  style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
                >
                  <Text style={{ fontSize: 26, lineHeight: 28 }}>❤️</Text>
                </Pressable>
              )}
            </View>
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
