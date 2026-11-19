import { View, Text, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { AiChoreType } from "../../api/chores-management/schemas";
import { Colors } from "../../constants/Colors";

const OPTIONS: { value: AiChoreType; label: string }[] = [
  { value: "MAKE_BED", label: "Dọn giường" },
  { value: "CLEAN_ROOM", label: "Dọn phòng" },
  { value: "FOLD_CLOTHES", label: "Gấp quần áo" },
  { value: "CLEAN_DESK", label: "Dọn bàn" },
  { value: "FEED_PET", label: "Cho thú cưng ăn" },
  { value: "WASH_DISHES", label: "Rửa chén bát" },
  { value: "TAKE_OUT_TRASH", label: "Đổ rác" },
];

export function AiChoreTypeSelector({
  value,
  onChange,
}: {
  value: AiChoreType | null;
  onChange: (value: AiChoreType | null) => void;
}) {
  return (
    <View className="gap-2 py-3">
      <Text className="font-semibold text-slate-800">
        Loại việc để AI kiểm tra
      </Text>
      <Text className="text-sm text-slate-500">
        Chọn loại phù hợp với ảnh minh chứng. Khi AI chưa chắc chắn, phụ huynh
        sẽ duyệt.
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {[{ value: null, label: "Phụ huynh duyệt" }, ...OPTIONS].map(
          (option) => (
            <Pressable
              key={option.value ?? "MANUAL"}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ checked: value === option.value }}
              onPress={() => onChange(option.value)}
              className="min-h-12 flex-row items-center gap-2 rounded-xl border px-3 py-2"
              style={{
                borderColor:
                  value === option.value
                    ? Colors.parent.primary
                    : Colors.parent.border,
                backgroundColor: value === option.value ? "#ECFCCB" : "#FFFFFF",
              }}
            >
              <Ionicons
                name={
                  value === option.value
                    ? "radio-button-on"
                    : "radio-button-off"
                }
                size={18}
                color={Colors.parent.text}
              />
              <Text className="text-sm text-slate-800">{option.label}</Text>
            </Pressable>
          ),
        )}
      </View>
    </View>
  );
}
