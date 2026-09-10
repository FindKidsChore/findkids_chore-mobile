import React, { useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useCallStore } from "../../store/useCallStore";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { useSocket } from "../../hooks/useSocket";
import { callControllerGetToken } from "../../api/chat-call-webrtc/chat-call-webrtc";

const { width } = Dimensions.get("window");

export function IncomingCallBanner() {
  const {
    isIncoming,
    callerName,
    callType,
    roomId,
    acceptCall,
    rejectCall,
    setIncomingCall,
  } = useCallStore();
  const router = useRouter();
  const { socket } = useSocket();

  const translateY = useSharedValue(-150);

  useEffect(() => {
    if (!socket) return;

    const onCallIncoming = (data: {
      callerId: string;
      callerName: string;
      roomId: string;
      callType: any;
    }) => {
      setIncomingCall(
        data.roomId,
        data.callerId,
        data.callerName,
        data.callType,
      );
    };

    socket.on("call_incoming", onCallIncoming);
    return () => {
      socket.off("call_incoming", onCallIncoming);
    };
  }, [socket]);

  useEffect(() => {
    if (isIncoming) {
      translateY.value = withSpring(50, { damping: 15, stiffness: 90 });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      translateY.value = withTiming(-150);
    }
  }, [isIncoming]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  const executeCall = async (roomIdToCall: string) => {
    try {
      const res = await callControllerGetToken({ roomName: roomIdToCall });
      const { token, wsUrl } = res as any;
      router.push(
        `/call?url=${encodeURIComponent(wsUrl)}&token=${encodeURIComponent(token)}`,
      );
    } catch (error) {
      console.error("Lỗi khi tham gia phòng:", error);
    }
  };

  const handleAccept = async () => {
    acceptCall();
    // Khi chấp nhận, đóng banner và mở màn hình Call
    translateY.value = withTiming(-150, {}, () => {
      if (roomId) {
        runOnJS(executeCall)(roomId);
      }
    });
  };

  const handleReject = () => {
    rejectCall();
    // Phát event socket từ chối ở đây nếu cần
  };

  if (!isIncoming) return null;

  return (
    <Animated.View
      style={[styles.container, animatedStyle]}
      className="absolute top-0 w-full z-50 px-4"
    >
      <View className="bg-slate-800 rounded-3xl p-5 shadow-lg shadow-black/50 border border-slate-700 flex-row items-center justify-between">
        <View className="flex-row items-center flex-1">
          <View className="w-12 h-12 bg-slate-700 rounded-full items-center justify-center mr-3">
            <Ionicons
              name={callType === "VIDEO" ? "videocam" : "call"}
              size={24}
              color="#38BDF8"
            />
          </View>
          <View className="flex-1">
            <Text className="text-white text-base font-bold" numberOfLines={1}>
              {callerName || "Người thân"}
            </Text>
            <Text className="text-slate-400 text-sm">
              Đang gọi {callType === "VIDEO" ? "Video" : "Thoại"}...
            </Text>
          </View>
        </View>

        <View className="flex-row gap-3">
          <TouchableOpacity
            onPress={handleReject}
            className="w-12 h-12 bg-rose-500 rounded-full items-center justify-center shadow-md shadow-rose-500/30"
          >
            <Ionicons name="close" size={24} color="white" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleAccept}
            className="w-12 h-12 bg-emerald-500 rounded-full items-center justify-center shadow-md shadow-emerald-500/30"
          >
            <Ionicons name="call" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    // left: 0,
    // right: 0,
  },
});
