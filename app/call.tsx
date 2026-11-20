import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useCallStore } from "../src/store/useCallStore";

// LiveKit được giữ ở RootLayout để thu nhỏ cuộc gọi không ngắt kết nối.
export default function CallScreen() {
  const router = useRouter();
  const credentials = useCallStore((state) => state.credentials);
  const resetCallState = useCallStore((state) => state.resetCallState);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#101827",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {!credentials && (
        <>
          <Text style={{ color: "white", fontSize: 18 }}>
            Không thể mở cuộc gọi
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            onPress={() => {
              resetCallState();
              router.canGoBack() ? router.back() : router.replace("/");
            }}
            style={{
              marginTop: 24,
              minHeight: 48,
              borderRadius: 24,
              backgroundColor: "#FF493F",
              paddingHorizontal: 28,
              justifyContent: "center",
            }}
          >
            <Text style={{ color: "white", fontWeight: "700" }}>Quay lại</Text>
          </Pressable>
        </>
      )}
    </View>
  );
}
