import { ScrollView, Pressable, Text, View } from "react-native";
import * as Haptics from "expo-haptics";

const MOCK_QUICK_REPLIES = [
  {
    id: "1",
    text: "🥺 Nhớ Bố quá!",
    bgClass: "bg-amber-100",
    textClass: "text-amber-800",
  },
  {
    id: "2",
    text: "🏡 Về sớm nhé",
    bgClass: "bg-[#d9f99d]",
    textClass: "text-lime-800",
  },
  {
    id: "3",
    text: "❤️ Thả tim",
    bgClass: "bg-rose-100",
    textClass: "text-rose-600",
  },
  {
    id: "4",
    text: "🎉 Tuyệt vời!",
    bgClass: "bg-blue-100",
    textClass: "text-blue-800",
  },
];

export const QuickReplies = ({
  onSelect,
}: {
  onSelect: (text: string) => void;
}) => {
  return (
    <View className="bg-white border-b border-slate-100 max-h-[50px] min-h-[50px]">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, alignItems: "center" }}
      >
        {MOCK_QUICK_REPLIES.map((reply) => (
          <Pressable
            key={reply.id}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onSelect(reply.text);
            }}
            className={`px-4 py-1.5 rounded-full mr-3 ${reply.bgClass} flex-row items-center justify-center border border-slate-200/50`}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            <Text className={`font-semibold text-[14px] ${reply.textClass}`}>
              {reply.text}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
};
