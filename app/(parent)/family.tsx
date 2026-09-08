import { FamilyChatList } from "../../src/components/chat/FamilyChatList";
import { ChatListItemProps } from "../../src/components/chat/ChatListItem";
import { ParentScreen } from "../../src/components/layout/ParentScreen";
import { View, StyleSheet, ActivityIndicator, Text } from "react-native";
import { useChatControllerGetThreads } from "../../src/api/chat/chat";
import { useFamilyControllerGetFamilyDetails } from "../../src/api/family-management/family-management";
import { formatMessageDate } from "../../src/utils/date";
import { useAuthStore } from "../../src/store/useAuthStore";
import { useMemo, useEffect, useState } from "react";
import { useSocket } from "../../src/hooks/useSocket";
import { useQueryClient } from "@tanstack/react-query";
import { getChatControllerGetThreadsQueryKey } from "../../src/api/chat/chat";

export default function FamilyScreen() {
  const { userId, name: currentUserName } = useAuthStore();
  const { data: familyData, isLoading: isFamilyLoading } =
    useFamilyControllerGetFamilyDetails();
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

  const onRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["familyControllerGetFamilyDetails"],
      }),
      refetchThreads(),
    ]);
    setIsRefreshing(false);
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
      groupThread?.lastMessage || "Cả nhà mình tối nay ăn gì nhỉ?";
    const lastMessage = isMyLastMessage
      ? `Bạn: ${displayMessage}`
      : displayMessage;

    return {
      id: `FAMILY_${familyData.id}`,
      name: "Tổ Ấm Yêu Thương",
      avatarUrl: "https://i.pravatar.cc/150?img=5",
      lastMessage,
      time: groupThread?.lastMessageAt
        ? formatMessageDate(groupThread?.lastMessageAt)
        : "11:35",
      type: "text",
      unreadCount: groupThread?.unreadCount || 0,
      isOnline: true,
      roleEmoji: "👨‍👩‍👧‍👦",
    };
  }, [familyData, threads]);

  const conversations: ChatListItemProps[] = useMemo(() => {
    if (!familyData) return [];

    const result: ChatListItemProps[] = [];

    // 2. Thêm các thành viên (trừ bản thân)
    const members = familyData.members.filter(
      (m) => m.id !== userId && m.name !== currentUserName,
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
      let roleEmoji = "🧑";
      if (member.role === "PARENT") roleEmoji = "👨‍🔧";
      if (member.role === "KID") roleEmoji = "👧";

      const isMyLastMessage = thread?.lastMessageSenderId === userId;
      const displayMessage =
        thread?.lastMessage ||
        `Hãy gửi lời chào đầu tiên đến ${member.name} nhé!`;
      const lastMessage = isMyLastMessage
        ? `Bạn: ${displayMessage}`
        : displayMessage;

      result.push({
        id: threadId,
        name: member.name,
        avatarUrl: member.avatarUrl || "https://i.pravatar.cc/150?img=12",
        lastMessage,
        time: thread?.lastMessageAt
          ? formatMessageDate(thread?.lastMessageAt)
          : "",
        type: "text",
        unreadCount: thread?.unreadCount || 0,
        isOnline: member.status === "ONLINE", // Cần field thật nếu có
        roleEmoji,
      });
    });

    return result;
  }, [familyData, threads, userId]);

  return (
    <ParentScreen title="Gia đình" noScroll>
      <View style={styles.container}>
        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#84cc16" />
          </View>
        ) : isError ? (
          <View className="flex-1 items-center justify-center">
            <Text className="text-red-500">
              Đã có lỗi xảy ra khi tải danh sách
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
