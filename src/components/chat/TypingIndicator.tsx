import { View, Image, Text } from "react-native";
import { TypingAnimation } from "react-native-typing-animation";

interface TypingUser {
  id: string;
  name: string;
  avatarUrl?: string;
}

interface TypingIndicatorProps {
  isGroup?: boolean;
  typingUsers?: TypingUser[];
}

export const TypingIndicator = ({
  isGroup,
  typingUsers,
}: TypingIndicatorProps) => {
  if (!typingUsers || typingUsers.length === 0) return null;

  const renderDots = () => (
    <View className="bg-slate-200 rounded-3xl rounded-bl-sm relative h-[34px] w-[56px] shadow-sm">
      <TypingAnimation
        dotColor="#64748B"
        dotMargin={6}
        dotAmplitude={3}
        dotSpeed={0.2}
        dotRadius={3.5}
        dotX={25}
        dotY={15}
      />
    </View>
  );

  return (
    <View className="flex-row items-end justify-start w-full mb-4 mt-1 px-4">
      {isGroup && (
        <View className="relative">
          <Image
            source={{
              uri: typingUsers[0]?.avatarUrl || "https://i.pravatar.cc/100",
            }}
            className="w-8 h-8 rounded-full mr-2 mb-1 bg-slate-200"
          />
          {typingUsers.length > 1 && (
            <View className="absolute -top-2 -right-1 bg-lime-500 rounded-full w-4 h-4 items-center justify-center border border-white">
              <Text className="text-[9px] text-white font-bold">
                +{typingUsers.length - 1}
              </Text>
            </View>
          )}
        </View>
      )}
      <View>
        {isGroup && typingUsers.length > 0 && (
          <Text className="text-[10px] font-bold text-slate-400 mb-1 ml-2">
            {typingUsers.map((u) => u.name).join(", ")}
          </Text>
        )}
        {renderDots()}
      </View>
    </View>
  );
};
