import { FamilyChatList } from "../../src/components/chat/FamilyChatList";
import { ChatListItemProps } from "../../src/components/chat/ChatListItem";
import { ParentScreen } from "../../src/components/layout/ParentScreen";
import { View, StyleSheet, ActivityIndicator, Text } from "react-native";
import { useChatControllerGetThreads } from "../../src/api/chat/chat";
import { useFamilyControllerGetFamilyDetails } from "../../src/api/family-management/family-management";
import { formatMessageDate } from "../../src/utils/date";
import { useAuthStore } from "../../src/store/useAuthStore";
import { useMemo } from "react";

export default function FamilyScreen() {
  const { userId, name: currentUserName } = useAuthStore();
  const { data: familyData, isLoading: isFamilyLoading } =
    useFamilyControllerGetFamilyDetails();
  const {
    data: threads,
    isLoading: isThreadsLoading,
    isError,
  } = useChatControllerGetThreads();

  const isLoading = isFamilyLoading || isThreadsLoading;

  const groupConversation: ChatListItemProps | undefined = useMemo(() => {
    if (!familyData) return undefined;
    const groupThread = threads?.find(
      (t) => t.threadId === `FAMILY_${familyData.id}`,
    );
    return {
      id: `FAMILY_${familyData.id}`,
      name: "Tổ Ấm Yêu Thương",
      avatarUrl: "https://i.pravatar.cc/150?img=5",
      lastMessage: groupThread?.lastMessage,
      time: formatMessageDate(groupThread?.lastMessageAt),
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
    members.forEach((member) => {
      // Thread ID cho chat 1-1 thường là sự kết hợp 2 ID hoặc chính ID của người kia
      // (Backend đang dùng THREAD#<userId>)
      const threadId = [userId, member.id].sort().join("_");
      const thread = threads?.find((t) => t.threadId === threadId);

      let roleEmoji = "🧑";
      if (member.role === "PARENT") roleEmoji = "👨‍🔧";
      if (member.role === "KID") roleEmoji = "👧";

      result.push({
        id: threadId,
        name: member.name,
        avatarUrl: member.avatarUrl || "https://i.pravatar.cc/150?img=12",
        lastMessage: thread?.lastMessage,
        time: formatMessageDate(thread?.lastMessageAt),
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
