import { useTranslation } from "../../src/i18n/useTranslation";
import { FamilyChatList } from "../../src/components/chat/FamilyChatList";
import { ChatListItemProps } from "../../src/components/chat/ChatListItem";
import { ParentScreen } from "../../src/components/layout/ParentScreen";
import { View, StyleSheet, ActivityIndicator, Text } from "react-native";
import { useChatControllerGetThreads } from "../../src/api/chat/chat";
import { useFamilyControllerGetFamilyDetails } from "../../src/api/family-management/family-management";
import { formatMessageDate } from "../../src/utils/date";
import { useAuthStore } from "../../src/store/useAuthStore";
import { useCallback, useMemo, useEffect, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useSocket } from "../../src/hooks/useSocket";
import { useQueryClient } from "@tanstack/react-query";
import { getChatControllerGetThreadsQueryKey } from "../../src/api/chat/chat";

export default function FamilyScreen() {
  const { t, language } = useTranslation();
  const { userId } = useAuthStore();
  const {
    data: familyData,
    isLoading: isFamilyLoading,
    refetch: refetchFamily,
  } = useFamilyControllerGetFamilyDetails();
  const {
    data: threads,
    isLoading: isThreadsLoading,
    isError,
    refetch: refetchThreads,
    isRefetching: isRefetchingThreads,
  } = useChatControllerGetThreads();

  const queryClient = useQueryClient();
  const { socket } = useSocket();

  const [isRefreshing, setIsRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void refetchFamily({ cancelRefetch: false });
    }, [refetchFamily]),
  );

  const onRefresh = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([
        refetchFamily({ cancelRefetch: false }),
        refetchThreads({ cancelRefetch: false }),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = () => {
      queryClient.invalidateQueries({
        queryKey: getChatControllerGetThreadsQueryKey(),
      });
    };

    socket.on("receive_message", handleNewMessage);
    return () => {
      socket.off("receive_message", handleNewMessage);
    };
  }, [socket, queryClient]);

  const isLoading = isFamilyLoading || isThreadsLoading;

  const groupConversation: ChatListItemProps | undefined = useMemo(() => {
    if (!familyData) return undefined;
    const groupThread = threads?.find(
      (t) => t.threadId === `FAMILY_${familyData.id}`,
    );
    const isMyLastMessage = groupThread?.lastMessageSenderId === userId;
    const displayMessage =
      groupThread?.lastMessage || t("chat.empty");
    const lastMessage = isMyLastMessage
      ? t("chat.you", { message: displayMessage })
      : displayMessage;

    return {
      id: `FAMILY_${familyData.id}`,
      name: t("chat.familyHome"),
      lastMessage,
      time: groupThread?.lastMessageAt
        ? formatMessageDate(groupThread.lastMessageAt, language)
        : "",
      type: "text",
      unreadCount: groupThread?.unreadCount || 0,
      isOnline: true,
      roleEmoji: "👨‍👩‍👧‍👦",
    };
  }, [familyData, threads, userId, t, language]);

  const conversations: ChatListItemProps[] = useMemo(() => {
    if (!familyData) return [];

    const result: ChatListItemProps[] = [];

    const members = familyData.members.filter(
      (member) =>
        member.id !== userId &&
        !(member.role === "KID" && member.status === "PENDING"),
    );
    // Gắn thông tin thread để sắp xếp
    const mappedMembers = members.map((member) => {
      const threadId = [userId, member.id].sort().join("_");
      const thread = threads?.find((t) => t.threadId === threadId);
      return {
        member,
        threadId,
        thread,
        lastMessageAt: thread?.lastMessageAt || "",
      };
    });

    // Sắp xếp: có tin nhắn (mới nhất lên trên), chưa có tin nhắn (xuống dưới)
    mappedMembers.sort((a, b) => {
      if (!a.lastMessageAt && !b.lastMessageAt) return 0;
      if (!a.lastMessageAt) return 1;
      if (!b.lastMessageAt) return -1;
      return (
        new Date(b.lastMessageAt).getTime() -
        new Date(a.lastMessageAt).getTime()
      );
    });

    mappedMembers.forEach(({ member, threadId, thread }) => {
      const displayName = member.displayName ?? member.name;
      let roleEmoji = "🧑";
      if (member.role === "PARENT") roleEmoji = "👨‍🔧";
      if (member.role === "KID") roleEmoji = "👧";

      const isMyLastMessage = thread?.lastMessageSenderId === userId;
      const displayMessage =
        thread?.lastMessage ||
        t("chat.greet", { name: displayName });
      const lastMessage = isMyLastMessage
        ? t("chat.you", { message: displayMessage })
        : displayMessage;

      result.push({
        id: threadId,
        name: displayName,
        avatarUrl: member.avatarUrl,
        lastMessage,
        time: thread?.lastMessageAt
          ? formatMessageDate(thread.lastMessageAt, language)
          : "",
        type: "text",
        unreadCount: thread?.unreadCount || 0,
        isOnline: member.status === "ONLINE", // Cần field thật nếu có
        roleEmoji,
      });
    });

    return result;
  }, [familyData, threads, userId, t, language]);

  return (
    <ParentScreen title={t("family.title")} noScroll>
      <View style={styles.container}>
        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#84cc16" />
          </View>
        ) : isError ? (
          <View className="flex-1 items-center justify-center">
            <Text className="text-red-500">
              {t("family.loadError")}
            </Text>
          </View>
        ) : (
          <FamilyChatList
            conversations={conversations}
            groupConversation={groupConversation}
            refreshing={isRefreshing}
            onRefresh={onRefresh}
          />
        )}
      </View>
    </ParentScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginHorizontal: -16, // ParentScreen has internal padding, negate it for full width
    marginBottom: -16,
  },
});
