import { useTranslation } from "../src/i18n/useTranslation";
import { useMemo } from "react";
import { FlatList, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";

import {
  getCallHistory,
  type CallHistoryItem,
} from "../src/services/callHistoryService";
import { useAuthStore } from "../src/store/useAuthStore";

const STATUS_LABELS: Record<CallHistoryItem["status"], string> = {
  RINGING: "Đang gọi",
  CONNECTED: "Đang kết nối",
  REJECTED: "Đã từ chối",
  MISSED: "Cuộc gọi nhỡ",
  CANCELLED: "Đã hủy",
  ENDED: "Đã kết thúc",
  FAILED: "Kết nối thất bại",
};

const formatDuration = (seconds?: number) => {
  if (!seconds) return "";
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${(seconds % 60).toString().padStart(2, "0")}`;
};

export default function CallHistoryScreen() {
  const { t, language } = useTranslation();
  const router = useRouter();
  const { threadId, name } = useLocalSearchParams<{
    threadId?: string;
    name?: string;
  }>();
  const userId = useAuthStore((state) => state.userId);
  const { data = [], isLoading } = useQuery({
    queryKey: ["call-history"],
    queryFn: getCallHistory,
  });
  const history = useMemo(
    () => data.filter((item) => !threadId || item.threadId === threadId),
    [data, threadId],
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-950">
      <View className="flex-row items-center border-b border-white/10 px-4 py-3">
        <TouchableOpacity
          accessibilityLabel={t("common.back")}
          onPress={() => router.back()}
          className="h-12 w-12 items-center justify-center"
        >
          <Ionicons name="chevron-back" size={28} color="#E2E8F0" />
        </TouchableOpacity>
        <View>
          <Text className="text-xl font-bold text-slate-50">
            {t("call.history")}
          </Text>
          <Text className="text-sm text-slate-400">
            {name || t("family.title")}
          </Text>
        </View>
      </View>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 12, flexGrow: 1 }}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center">
            <Ionicons name="call-outline" size={52} color="#64748B" />
            <Text className="mt-3 text-slate-400">
              {isLoading ? "Đang tải…" : "Chưa có cuộc gọi"}
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const outgoing = item.callerId === userId;
          const missed = item.status === "MISSED" || item.status === "REJECTED";
          return (
            <View className="flex-row items-center rounded-3xl border border-white/10 bg-slate-900 px-4 py-4">
              <View
                className={`h-12 w-12 items-center justify-center rounded-full ${missed ? "bg-rose-400/15" : "bg-lime-300/15"}`}
              >
                <Ionicons
                  name={item.callType === "VIDEO" ? "videocam" : "call"}
                  size={23}
                  color={missed ? "#FDA4AF" : "#D9F99D"}
                />
              </View>
              <View className="ml-3 flex-1">
                <Text className="font-bold text-slate-100">
                  {outgoing ? "Cuộc gọi đi" : t("notifications.incomingCall")}
                </Text>
                <Text
                  className={`mt-1 text-sm ${missed ? "text-rose-300" : "text-slate-400"}`}
                >
                  {STATUS_LABELS[item.status]}
                  {item.durationSeconds
                    ? ` · ${formatDuration(item.durationSeconds)}`
                    : ""}
                </Text>
              </View>
              <Text className="text-xs text-slate-500">
                {new Date(item.startedAt).toLocaleDateString(language)}
              </Text>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}
