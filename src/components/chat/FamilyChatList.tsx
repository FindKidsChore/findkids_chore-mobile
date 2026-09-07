import { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  NativeSyntheticEvent,
  NativeScrollEvent,
  LayoutAnimation,
  Platform,
  UIManager,
  Animated,
  Alert,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  useAudioRecorder,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
} from "expo-audio";
import { useRouter } from "expo-router";
import { ChatListItem, ChatListItemProps } from "./ChatListItem";
import { HapticTouchableOpacity as TouchableOpacity } from "../ui/HapticTouchableOpacity";
import { ChatPreviewModal } from "./ChatPreviewModal";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export interface FamilyChatListProps {
  conversations: ChatListItemProps[];
  groupConversation?: ChatListItemProps;
  refreshing?: boolean;
  onRefresh?: () => void;
}

export function FamilyChatList({
  conversations,
  groupConversation,
  refreshing = false,
  onRefresh,
}: FamilyChatListProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [isExpanded, setIsExpanded] = useState(true);
  const [isRecording, setIsRecording] = useState(false);
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);

  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);

  const waveAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.timing(waveAnim, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
      ).start();
    } else {
      waveAnim.stopAnimation();
      waveAnim.setValue(0);
    }
  }, [isRecording]);

  const waveScale = waveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 3],
  });

  const waveOpacity = waveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.6, 0],
  });

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    const paddingToBottom = 20;
    const isScrollable = contentSize.height > layoutMeasurement.height;
    const isBottom =
      layoutMeasurement.height + contentOffset.y >=
      contentSize.height - paddingToBottom;

    const newIsExpanded = isScrollable ? isBottom : true;

    if (newIsExpanded !== isExpanded) {
      LayoutAnimation.configureNext({
        duration: 450,
        update: {
          type: LayoutAnimation.Types.spring,
          springDamping: 0.8,
        },
      });
      setIsExpanded(newIsExpanded);
    }
  };

  const startRecording = async () => {
    try {
      const permission = await requestRecordingPermissionsAsync();

      if (permission.status === "granted") {
        await setAudioModeAsync({
          allowsRecording: true,
          playsInSilentMode: true,
        });

        // Bật animation ngay lập tức
        setIsRecording(true);

        await audioRecorder.prepareToRecordAsync();
        audioRecorder.record();
      } else {
        Alert.alert(
          "Quyền truy cập",
          "Ứng dụng cần quyền truy cập micrô để thu âm lời nhắn.",
        );
      }
    } catch (err) {
      console.error("Failed to start recording", err);
      setIsRecording(false);
    }
  };

  const stopRecording = async () => {
    // Dừng animation
    setIsRecording(false);

    try {
      await audioRecorder.stop();
      await setAudioModeAsync({
        allowsRecording: false,
      });
      const uri = audioRecorder.uri;
      console.log("Đã lưu file ghi âm tại:", uri);

      // Ở đây sẽ xử lý gửi file ghi âm đi...
    } catch (err) {
      console.error("Failed to stop recording", err);
    }
  };

  return (
    <View className="flex-1 bg-slate-50">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#84cc16"
              colors={["#84cc16"]}
            />
          ) : undefined
        }
      >
        {/* Top Banner */}
        <View
          className="mx-4 mt-2 rounded-3xl p-5 overflow-hidden relative"
          style={{ backgroundColor: "#FFD166" }}
        >
          {/* Simulated Gradient Background */}
          <View className="absolute inset-0 bg-gradient-to-br from-amber-400 to-lime-500 opacity-90" />

          <View className="relative z-10">
            <View className="flex-row justify-between items-start mb-4">
              <View className="flex-row items-center">
                <View className="w-10 h-10 rounded-full bg-white/30 items-center justify-center mr-3">
                  <Ionicons name="home" size={24} color="#334155" />
                </View>
                <View>
                  <View className="flex-row items-center">
                    <Text className="text-2xl font-bold text-slate-800">
                      Tổ Ấm Yêu Thương
                    </Text>
                    <Ionicons
                      name="heart"
                      size={20}
                      color="#EF4444"
                      className="ml-1"
                    />
                  </View>
                  <Text className="text-sm text-slate-700 font-medium">
                    5 thành viên đang quây quần
                  </Text>
                </View>
              </View>

              <View className="w-6 h-6 rounded-full bg-red-600 items-center justify-center border-2 border-white/50">
                <Text className="text-white text-sm font-bold">3</Text>
              </View>
            </View>

            {/* Overlapping Avatars & Latest Message */}
            <TouchableOpacity
              onPress={() =>
                router.push(
                  `/chat/${groupConversation?.id || "group"}?name=Tổ Ấm Yêu Thương&isGroup=true`,
                )
              }
              onLongPress={() => setIsPreviewVisible(true)}
              delayLongPress={300}
              activeOpacity={0.85}
              className="mb-4"
              style={{
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 2,
                elevation: 2,
              }}
            >
              <View className="bg-white/80 rounded-2xl p-3 backdrop-blur-sm border border-white/40">
                <View className="flex-row items-center mb-2">
                  <View className="flex-row">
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
                    <View className="w-10 h-10 rounded-full border-2 border-white bg-slate-200/80 items-center justify-center ml-[-15px]">
                      <Text className="text-slate-600 font-bold text-sm">
                        +2
                      </Text>
                    </View>
                  </View>
                  <View className="flex-1 items-end">
                    <Text className="text-sm text-slate-500 font-medium bg-white/50 px-2 py-1 rounded-full">
                      {groupConversation?.time || ""}
                    </Text>
                  </View>
                </View>

                <View className="flex-row">
                  <Text className="text-xl mr-2">🌸</Text>
                  <View className="flex-1">
                    <Text className="text-base font-bold text-slate-700">
                      Tổ Ấm Yêu Thương
                    </Text>
                    <Text
                      className="text-base text-slate-600"
                      numberOfLines={1}
                    >
                      {groupConversation?.lastMessage || "Chưa có tin nhắn nào"}
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>

            {/* Action Buttons */}
            <View className="flex-row gap-3">
              <TouchableOpacity className="flex-1 flex-row items-center justify-center bg-lime-500 py-4 rounded-full shadow-sm">
                <Ionicons
                  name="image"
                  size={22}
                  color="white"
                  className="mr-2"
                />
                <Text className="text-white font-bold text-base">Gửi ảnh</Text>
              </TouchableOpacity>

              <TouchableOpacity className="flex-1 flex-row items-center justify-center bg-white py-4 rounded-full shadow-sm">
                <Ionicons
                  name="heart"
                  size={22}
                  color="#EF4444"
                  className="mr-2"
                />
                <Text className="text-slate-700 font-bold text-base">
                  Thả tim
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* List Section Header */}
        <View className="flex-row justify-between items-center px-4 mt-6 mb-4">
          <View className="flex-row items-center">
            <Ionicons
              name="people"
              size={26}
              color="#65A30D"
              className="mr-2"
            />
            <Text className="text-2xl font-bold text-slate-700">
              Người thân
            </Text>
          </View>
          {/* <View className="bg-orange-100 px-3 py-1 rounded-full">
            <Text className="text-orange-600 text-sm font-bold">
              5 hội thoại
            </Text>
          </View> */}
        </View>

        {/* Chat List */}
        <View className="px-4">
          {conversations.length > 0 &&
            conversations.map((item) => (
              <ChatListItem
                key={item.id}
                {...item}
                onPress={() =>
                  router.push(
                    `/chat/${item.id}?name=${encodeURIComponent(item.name)}&avatar=${encodeURIComponent(item.avatarUrl || "")}&isGroup=${item.id.startsWith("FAMILY_")}`,
                  )
                }
              />
            ))}
        </View>
      </ScrollView>

      {/* Floating Bottom Mic Button */}
      <View
        className="absolute bottom-0 left-0 right-0 items-center pt-2"
        pointerEvents="box-none"
        style={{ paddingBottom: insets.bottom > 0 ? insets.bottom + 16 : 24 }}
      >
        <TouchableOpacity
          className="items-center justify-center active:scale-95"
          activeOpacity={0.8}
          onPressIn={startRecording}
          onPressOut={stopRecording}
        >
          {/* Recording Wave */}
          {isRecording && (
            <Animated.View
              style={{
                position: "absolute",
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: "#84cc16",
                transform: [{ scale: waveScale }],
                opacity: waveOpacity,
              }}
            />
          )}

          {/* Normal Ripple Effect */}
          {isExpanded && !isRecording && (
            <>
              <View className="w-24 h-24 rounded-full bg-lime-500/10 items-center justify-center absolute" />
              <View className="w-20 h-20 rounded-full bg-lime-500/20 items-center justify-center absolute" />
            </>
          )}
          {/* Main Button */}
          <View className="rounded-full bg-lime-500 items-center justify-center shadow-lg shadow-lime-500/50 w-16 h-16">
            <Ionicons name="mic" size={32} color="white" />
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View className="bg-white/95 px-4 py-1.5 rounded-full mt-2 shadow-sm border border-slate-100">
            <Text className="text-slate-600 text-sm font-medium">
              {isRecording
                ? "Đang lắng nghe..."
                : "Giữ nút để nói với cả nhà ✨"}
            </Text>
          </View>
        )}
      </View>
      {/* Chat Preview Modal */}
      <ChatPreviewModal
        visible={isPreviewVisible}
        onClose={() => setIsPreviewVisible(false)}
        title="Tổ Ấm Yêu Thương"
        messages={[
          {
            id: "1",
            sender: "Ba Quang",
            content: "Cuối tuần này nhà mình đi công viên nhé?",
            isMe: false,
          },
          {
            id: "2",
            sender: "Con Gái",
            content: "Dạ, con thích đi xem thú ạ!",
            isMe: true,
          },
          {
            id: "3",
            sender: "Mẹ Hiền",
            content: "Tối nay cả nhà mình ăn lẩu ấm nhé cả nhà yêu ơi",
            isMe: false,
          },
          {
            id: "4",
            sender: "Mẹ Hiền",
            content: "Tối nay cả nhà mình ăn lẩu ấm nhé cả nhà yêu ơi",
            isMe: false,
          },
          {
            id: "5",
            sender: "Mẹ Hiền",
            content: "Tối nay cả nhà mình ăn lẩu ấm nhé cả nhà yêu ơi",
            isMe: false,
          },
          {
            id: "6",
            sender: "Mẹ Hiền",
            content: "Tối nay cả nhà mình ăn lẩu ấm nhé cả nhà yêu ơi",
            isMe: false,
          },
          {
            id: "7",
            sender: "Mẹ Hiền",
            content: "Tối nay cả nhà mình ăn lẩu ấm nhé cả nhà yêu ơi",
            isMe: false,
          },
          {
            id: "8",
            sender: "Mẹ Hiền",
            content: "Tối nay cả nhà mình ăn lẩu ấm nhé cả nhà yêu ơi",
            isMe: false,
          },
        ]}
      />
    </View>
  );
}
