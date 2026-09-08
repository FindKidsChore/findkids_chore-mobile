import React from "react";
import { FamilyChatList } from "../../src/components/chat/FamilyChatList";
import { ChatListItemProps } from "../../src/components/chat/ChatListItem";
import { ParentScreen } from "../../src/components/layout/ParentScreen";
import { View, StyleSheet } from "react-native";

export default function FamilyScreen() {
  const mockConversations: ChatListItemProps[] = [
    {
      id: "1",
      name: "Bố Yêu",
      roleEmoji: "👨‍🔧",
      avatarUrl: "https://i.pravatar.cc/150?img=11",
      isOnline: true,
      lastMessage: "Bố sắp về rồi, có quà siêu...",
      time: "11:35",
      type: "text",
    },
    {
      id: "2",
      name: "Mẹ Hiền",
      roleEmoji: "🌸",
      avatarUrl: "https://i.pravatar.cc/150?img=5",
      isOnline: true,
      lastMessage: "Con ăn xế chưa nào? Bé...",
      time: "11:10",
      type: "text",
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
    },
    {
      id: "4",
      name: "Bà Ngoại",
      roleEmoji: "👵",
      avatarUrl: "https://i.pravatar.cc/150?img=47",
      isOnline: false,
      lastMessage: "Bà gửi bánh rán thơm ngo...",
      time: "09:18",
      type: "text",
      unreadCount: 1,
    },
    {
      id: "5",
      name: "Anh Hai",
      roleEmoji: "🎮",
      avatarUrl: "https://i.pravatar.cc/150?img=12",
      isOnline: true,
      lastMessage: "Học bài xong cùng chơi...",
      time: "Hôm qua",
      type: "text",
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
    marginHorizontal: -16,
    marginBottom: -16,
  },
});
