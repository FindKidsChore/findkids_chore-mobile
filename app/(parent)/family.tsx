import React from "react";
import { FamilyChatList } from "../../src/components/chat/FamilyChatList";
import { ChatListItemProps } from "../../src/components/chat/ChatListItem";
import { ParentScreen } from "../../src/components/layout/ParentScreen";
import { View, StyleSheet } from "react-native";

export default function FamilyScreen() {
  const mockConversations: ChatListItemProps[] = [
    {
      id: "1",
      name: "Bé Na",
      roleEmoji: "👧",
      avatarUrl: "https://i.pravatar.cc/150?img=9",
      isOnline: true,
      lastMessage: "Mẹ ơi con dọn xong phòng rồi!",
      time: "11:35",
      type: "text",
      rightAction: "reaction",
      reactionEmoji: "❤️",
    },
    {
      id: "2",
      name: "Bé Tí",
      roleEmoji: "👦",
      avatarUrl: "https://i.pravatar.cc/150?img=11",
      isOnline: true,
      lastMessage: "Tí muốn đổi quà mô hình xe...",
      time: "11:10",
      type: "text",
      rightAction: "call",
    },
    {
      id: "3",
      name: "Ông Nội",
      roleEmoji: "👴",
      avatarUrl: "https://i.pravatar.cc/150?img=68",
      isOnline: false,
      type: "voice",
      voiceDuration: "0:15",
      time: "10:45",
      unreadCount: 1,
      rightAction: "call",
    },
  ];

  return (
    <ParentScreen title="Gia đình" noScroll>
      <View style={styles.container}>
        <FamilyChatList conversations={mockConversations} />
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
