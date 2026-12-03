import { useTranslation } from "../../i18n/useTranslation";
import {
  View,
  Text,
  TextInput,
  Pressable,
  LayoutAnimation,
  Keyboard,
  Platform,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { EdgeInsets } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";
import { useState, useEffect } from "react";
import {
  useAudioRecorder,
  useAudioRecorderState,
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
} from "expo-audio";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  SharedValue,
} from "react-native-reanimated";

const MAX_VIDEO_DURATION_MS = 60 * 1000; // Giới hạn video tối đa 1 phút cho toàn bộ App

// Component vẽ 1 thanh sóng âm động
const WaveformBar = ({
  meteringValue,
  index,
  totalBars,
  color = "bg-white",
}: {
  meteringValue: SharedValue<number>;
  index: number;
  totalBars: number;
  color?: string;
}) => {
  const animatedStyle = useAnimatedStyle(() => {
    // Tạo độ nhiễu (noise) ngẫu nhiên nhưng cố định theo index để sóng không đều nhau chằn chặn
    const noise = Math.abs(Math.sin(index * 0.5)) * 0.5 + 0.5; // 0.5 to 1.0
    // Metering từ 0 -> 1. Chiều cao từ 4px -> 24px
    const targetHeight = 4 + meteringValue.value * 20 * noise;

    return {
      height: withSpring(targetHeight, {
        damping: 15,
        stiffness: 100,
        mass: 0.5,
      }),
    };
  });

  return (
    <Animated.View
      className={`w-1 ${color} rounded-full mx-[1.5px]`}
      style={[{ minHeight: 4 }, animatedStyle]}
    />
  );
};

interface ChatInputFooterProps {
  message: string;
  setMessage: (msg: string) => void;
  isAudioMode: boolean;
  setIsAudioMode: (val: boolean) => void;
  isRecording: boolean;
  setIsRecording: (val: boolean) => void;
  isMenuExpanded: boolean;
  toggleMenu: (val: boolean) => void;
  handleSend: () => void;
  handleSendHeart: () => void;
  handleSendAudio: (uri?: string) => void;
  handleSendMedia?: (
    mediaAssets: {
      uri: string;
      type: "image" | "video";
      width: number;
      height: number;
    }[],
  ) => void;
  insets: EdgeInsets;
  onTyping: () => void;
}

export const ChatInputFooter = ({
  message,
  setMessage,
  isAudioMode,
  setIsAudioMode,
  isRecording,
  setIsRecording,
  isMenuExpanded,
  toggleMenu,
  handleSend,
  handleSendHeart,
  handleSendAudio,
  handleSendMedia,
  insets,
  onTyping,
}: ChatInputFooterProps) => {
  const { t } = useTranslation();
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const [paddingBottom, setPaddingBottom] = useState(
    insets.bottom > 0 ? insets.bottom : 20,
  );

  const handlePickImage = async () => {
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(
        t("common.permission"),
        t("chat.photoPermission"),
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsMultipleSelection: true,
      quality: 0.5,
      orderedSelection: true,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      // Kiểm tra xem có video nào vượt quá 1 phút không
      const hasOversizedVideo = result.assets.some(
        (asset) =>
          asset.type === "video" &&
          asset.duration &&
          asset.duration > MAX_VIDEO_DURATION_MS,
      );

      if (hasOversizedVideo) {
        Alert.alert(
          t("chat.videoTooLong"),
          t("chat.videoLimit"),
        );
        return;
      }

      const mediaAssets = result.assets.map((asset) => ({
        uri: asset.uri,
        type: (asset.type === "video" ? "video" : "image") as "video" | "image",
        width: asset.width,
        height: asset.height,
      }));
      handleSendMedia?.(mediaAssets);
    }
  };

  const handleTakePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(t("common.permission"), t("chat.cameraPermission"));
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      quality: 0.5,
      videoMaxDuration: 60, // Tự động dừng quay khi đạt 1 phút
      videoExportPreset: ImagePicker.VideoExportPreset.H264_1280x720, // Nén video quay về 720p để chống phình dung lượng
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const asset = result.assets[0];

      // Đề phòng trường hợp lỗi hệ điều hành không tự dừng, kiểm tra lại (du di 1 giây)
      if (
        asset.type === "video" &&
        asset.duration &&
        asset.duration > MAX_VIDEO_DURATION_MS + 1000
      ) {
        Alert.alert(
          t("chat.videoTooLong"),
          t("chat.videoRetry"),
        );
        return;
      }

      handleSendMedia?.([
        {
          uri: asset.uri,
          type: (asset.type === "video" ? "video" : "image") as
            "video" | "image",
          width: asset.width,
          height: asset.height,
        },
      ]);
    }
  };

  // === AUDIO RECORDING LOGIC ===
  const meteringValue = useSharedValue(0);
  const [recordDuration, setRecordDuration] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const audioRecorder = useAudioRecorder({
    ...RecordingPresets.HIGH_QUALITY,
    isMeteringEnabled: true,
  });

  const recorderState = useAudioRecorderState(audioRecorder, 100);

  useEffect(() => {
    if (recorderState.isRecording && recorderState.metering !== undefined) {
      // Metering range: thường từ -60dB (im lặng) đến 0dB (to nhất)
      const minDb = -50;
      let normalized = (recorderState.metering - minDb) / Math.abs(minDb);
      if (normalized < 0) normalized = 0.05;
      if (normalized > 1) normalized = 1;
      meteringValue.value = normalized;
    } else if (!isPaused) {
      meteringValue.value = 0;
    }
    // Tính thời lượng giây
    if (recorderState.isRecording && recorderState.durationMillis) {
      setRecordDuration(Math.floor(recorderState.durationMillis / 1000));
    }
  }, [recorderState, isPaused]);

  // Hàm định dạng thời gian mm:ss
  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const startRecording = async () => {
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) return; // Nếu từ chối, im lặng không báo lỗi theo yêu cầu

      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      setIsRecording(true);
      setIsPaused(false);
      setRecordDuration(0);
      meteringValue.value = 0;

      // Auto-collapse menu in Audio Mode
      if (isMenuExpanded && isAudioMode) {
        toggleMenu(false);
      }

      // Bắt buộc trên iOS phải bật allowsRecordingIOS thì mới cho record
      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
    } catch (error) {
      console.log("Lỗi bắt đầu thu âm:", error);
      setIsRecording(false);
    }
  };

  const stopRecording = async (shouldSend: boolean) => {
    try {
      setIsRecording(false);
      setIsPaused(false);
      meteringValue.value = 0;
      if (audioRecorder.isRecording || isPaused) {
        audioRecorder.stop();
        const uri = audioRecorder.uri;
        if (shouldSend && uri) {
          handleSendAudio(uri);
        }
      }
    } catch (error) {
      console.log("Lỗi dừng thu âm:", error);
    }
  };

  const togglePause = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (isPaused) {
      audioRecorder.record();
      setIsPaused(false);
    } else {
      audioRecorder.pause();
      setIsPaused(true);
    }
  };
  // ==============================

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSubscription = Keyboard.addListener(showEvent, () =>
      setKeyboardVisible(true),
    );
    const hideSubscription = Keyboard.addListener(hideEvent, () =>
      setKeyboardVisible(false),
    );

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  return (
    <View
      className="bg-white border-t border-slate-100"
      style={{
        paddingBottom: isKeyboardVisible ? 4 : Math.max(insets.bottom, 4),
      }}
    >
      {/* --- SEGMENTED CONTROL TABS --- */}
      <View className="flex-row items-center justify-center bg-slate-100 rounded-full mx-4 mt-3 mb-1 p-1">
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            LayoutAnimation.configureNext(
              LayoutAnimation.Presets.easeInEaseOut,
            );
            setIsAudioMode(false);
          }}
          className={`flex-1 flex-row items-center justify-center py-2 rounded-full ${!isAudioMode ? "bg-white" : ""}`}
          style={
            !isAudioMode
              ? {
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.1,
                  shadowRadius: 2,
                  elevation: 1,
                }
              : {}
          }
        >
          <Ionicons
            name="keypad"
            size={16}
            color={!isAudioMode ? Colors.parent.primary : "#94A3B8"}
          />
          <Text
            className={`ml-2 text-[14px] font-bold ${!isAudioMode ? "text-slate-800" : "text-slate-500"}`}
          >
            {t("chat.type")}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            LayoutAnimation.configureNext(
              LayoutAnimation.Presets.easeInEaseOut,
            );
            setIsAudioMode(true);
          }}
          className={`flex-1 flex-row items-center justify-center py-2 rounded-full ${isAudioMode ? "bg-white" : ""}`}
          style={
            isAudioMode
              ? {
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.1,
                  shadowRadius: 2,
                  elevation: 1,
                }
              : {}
          }
        >
          <Ionicons
            name="mic"
            size={16}
            color={isAudioMode ? Colors.parent.primary : "#94A3B8"}
          />
          <Text
            className={`ml-2 text-[14px] font-bold ${isAudioMode ? "text-slate-800" : "text-slate-500"}`}
          >
            {t("chat.speak")}
          </Text>
        </Pressable>
      </View>

      <View className="flex-row items-center justify-between w-full px-2 min-h-[90px] py-2">
        {isAudioMode ? (
          /* ================================== */
          /* AUDIO MODE FOOTER (KID-FRIENDLY)   */
          /* ================================== */
          <>
            {/* Left Big Menu */}
            {isMenuExpanded ? (
              <View className="flex-row items-center mr-1 gap-2">
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                  style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                >
                  <View
                    className="w-[50px] h-[50px] rounded-full items-center justify-center"
                    style={{ backgroundColor: Colors.parent.primary }}
                  >
                    <Ionicons name="add" size={32} color="white" />
                  </View>
                </Pressable>
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    handleTakePhoto();
                  }}
                  className="items-center justify-center bg-[#FFF7ED] border-[3px] border-[#F97316] rounded-full w-[50px] h-[50px]"
                  style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                >
                  <Ionicons name="camera" size={24} color="#F97316" />
                </Pressable>
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    handlePickImage();
                  }}
                  className="items-center justify-center bg-blue-50 border-[3px] border-blue-400 rounded-full w-[50px] h-[50px]"
                  style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                >
                  <Ionicons name="image" size={22} color="#3B82F6" />
                </Pressable>
              </View>
            ) : (
              <View className="flex-row items-center mr-1">
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    toggleMenu(true);
                  }}
                  className="items-center justify-center rounded-full w-[65px] h-[65px] bg-slate-100"
                  style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                >
                  <Ionicons
                    name="chevron-forward"
                    size={34}
                    color={Colors.parent.primary}
                  />
                </Pressable>
              </View>
            )}

            {/* Mic / Hold to Talk */}
            <Pressable
              onPressIn={startRecording}
              onPressOut={() => stopRecording(true)}
              className={`flex-1 mx-1 border-[4px] rounded-full h-[75px] flex-row items-center justify-center ${
                isRecording
                  ? "bg-[#84CC16] border-orange-200"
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
                {!isRecording ? (
                  <>
                    <Ionicons
                      name="mic"
                      size={32}
                      color="#D9F99D"
                      className="mr-1"
                    />
                    <View className="items-start">
                      <Text className="text-white font-black text-[16px] sm:text-[17px]">
                        {t("chat.hold")}
                      </Text>
                    </View>
                  </>
                ) : (
                  // Giao diện khi đang thu âm (Waveform ảo)
                  <View className="flex-row items-center justify-center">
                    <Ionicons
                      name="radio-button-on"
                      size={28}
                      color="white"
                      className="mr-3"
                    />
                    <View className="flex-row items-center">
                      {[...Array(12)].map((_, i) => (
                        <WaveformBar
                          key={i}
                          index={i}
                          totalBars={12}
                          meteringValue={meteringValue}
                        />
                      ))}
                    </View>
                    <Text className="text-white font-bold ml-3 text-lg w-[50px] text-center">
                      {formatDuration(recordDuration)}
                    </Text>
                  </View>
                )}
              </View>
            </Pressable>

            {/* Send Heart */}
            <Pressable
              onPress={handleSendHeart}
              className="items-center justify-center bg-rose-50 border-[3px] border-rose-400 rounded-full w-[65px] h-[65px] ml-1"
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
            >
              <Text style={{ fontSize: 30, lineHeight: 34 }}>❤️</Text>
            </Pressable>
          </>
        ) : /* ================================== */
        /* TEXT MODE FOOTER                   */
        /* ================================== */
        isRecording ? (
          <View className="flex-1 flex-row items-center justify-between gap-3 px-1">
            {/* Trash / Cancel */}
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                LayoutAnimation.configureNext(
                  LayoutAnimation.Presets.easeInEaseOut,
                );
                stopRecording(false); // Hủy thu âm
              }}
              className="items-center justify-center w-[40px] h-[40px]"
              style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
            >
              <Ionicons name="trash" size={24} color="#EF4444" />
            </Pressable>

            {/* Primary Color Recording Bar */}
            <View
              className="flex-1 flex-row items-center rounded-full px-1 py-1 min-h-[40px] justify-between"
              style={{ backgroundColor: Colors.parent.primary }}
            >
              <Pressable
                onPress={togglePause}
                className="w-[32px] h-[32px] bg-white rounded-full items-center justify-center"
                style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
              >
                <Ionicons
                  name={isPaused ? "play" : "pause"}
                  size={18}
                  color={Colors.parent.primary}
                  style={isPaused ? { marginLeft: 2 } : {}}
                />
              </Pressable>

              {/* Real Dynamic Waveform */}
              <View className="flex-1 flex-row items-center justify-center px-2 overflow-hidden">
                {[...Array(15)].map((_, i) => (
                  <WaveformBar
                    key={i}
                    index={i}
                    totalBars={15}
                    meteringValue={meteringValue}
                  />
                ))}
              </View>

              <Text className="text-white font-medium mr-2">
                {formatDuration(recordDuration)}
              </Text>
            </View>

            {/* Send Action */}
            <Pressable
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                LayoutAnimation.configureNext(
                  LayoutAnimation.Presets.easeInEaseOut,
                );
                stopRecording(true); // Dừng và gửi
              }}
              className="items-center justify-center w-[40px] h-[40px]"
              style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
            >
              <Ionicons name="send" size={24} color={Colors.parent.primary} />
            </Pressable>
          </View>
        ) : (
          <>
            {/* Left Menu */}
            {isMenuExpanded ? (
              <View className="flex-row items-center mr-2 gap-3">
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
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    handleTakePhoto();
                  }}
                  style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
                >
                  <Ionicons
                    name="camera"
                    size={26}
                    color={Colors.parent.primary}
                  />
                </Pressable>
                <Pressable
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    handlePickImage();
                  }}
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
                    LayoutAnimation.configureNext(
                      LayoutAnimation.Presets.easeInEaseOut,
                    );
                    startRecording(); // Kích hoạt ghi âm thay vì setIsRecording chay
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
              <View className="flex-row items-center mr-2 gap-3">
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
              </View>
            )}

            {/* Input Bar */}
            <View className="flex-1 flex-row items-center bg-slate-100 rounded-3xl px-3 py-1.5 mx-1 min-h-[38px] max-h-[120px]">
              <TextInput
                className="flex-1 text-[16px] text-slate-800 p-0 m-0 leading-5"
                placeholder={t("chat.messagePlaceholder")}
                placeholderTextColor="#94A3B8"
                multiline
                value={message}
                onChangeText={(text) => {
                  setMessage(text);
                  if (isMenuExpanded) {
                    toggleMenu(false);
                  }
                  onTyping();
                }}
                onFocus={() => {
                  if (isMenuExpanded) {
                    toggleMenu(false);
                  }
                }}
                onBlur={() => {
                  if (!isMenuExpanded) {
                    toggleMenu(true);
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
            <View className="ml-1 justify-center items-center">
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
    </View>
  );
};
