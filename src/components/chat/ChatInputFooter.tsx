import {
  View,
  Text,
  TextInput,
  Pressable,
  LayoutAnimation,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { EdgeInsets } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";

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
  handleSendAudio: () => void;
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
  insets,
  onTyping,
}: ChatInputFooterProps) => {
  return (
    <View
      className={`flex-row items-end bg-white border-t border-slate-100 ${isAudioMode ? "py-2 px-2" : "px-2 py-1.5"}`}
      style={{ paddingBottom: Math.max(insets.bottom, 4) }}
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
                <Ionicons name="mic" size={24} color={Colors.parent.primary} />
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
                <Ionicons name="mic" size={24} color={Colors.parent.primary} />
              </Pressable>
            </View>
          )}

          {/* Input Bar */}
          <View className="flex-1 flex-row items-center bg-slate-100 rounded-3xl px-3 py-1.5 mr-2 min-h-[38px] max-h-[120px]">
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
                onTyping();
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
              <Ionicons name="happy" size={24} color={Colors.parent.primary} />
            </Pressable>
          </View>

          {/* Right Action */}
          <View className="mb-2 justify-center items-center">
            {message.trim().length > 0 ? (
              <Pressable
                onPress={handleSend}
                style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}
              >
                <Ionicons name="send" size={24} color={Colors.parent.primary} />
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
  );
};
