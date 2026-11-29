import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  Alert,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { HapticTouchableOpacity as TouchableOpacity } from "../../src/components/ui/HapticTouchableOpacity";
import { Colors } from "../../src/constants/Colors";
import { DatePickerModal } from "../../src/components/ui/DatePickerModal";
import { format } from "date-fns";
import { vi } from "date-fns/locale";

export default function OnboardingStep2Screen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState("");
  const [birthday, setBirthday] = useState<Date | null>(null);
  const [parentAlias, setParentAlias] = useState("");
  const [isCalendarVisible, setIsCalendarVisible] = useState(false);

  const canContinue =
    name.trim().length > 0 &&
    birthday !== null &&
    parentAlias.trim().length > 0;

  const handleNext = () => {
    if (!name.trim()) {
      Alert.alert("Thiếu thông tin", "Vui lòng nhập tên bé");
      return;
    }
    if (!birthday) {
      Alert.alert("Thiếu thông tin", "Vui lòng chọn ngày sinh của bé");
      return;
    }
    if (!parentAlias.trim()) {
      Alert.alert("Thiếu thông tin", "Vui lòng nhập cách bé gọi bạn");
      return;
    }
    router.push({
      pathname: "/(onboarding)/step3-kid-avatar",
      params: {
        kidName: name.trim(),
        kidBirthday: birthday.toISOString(),
        parentAlias: parentAlias.trim(),
      },
    });
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { paddingTop: Math.max(insets.top, 20) }]}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Header */}
      <View style={styles.topBar}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Quay lại"
        >
          <Ionicons
            name="chevron-back"
            size={22}
            color={Colors.parent.secondary}
          />
        </TouchableOpacity>
        <View style={{ flex: 1 }} />
        <TouchableOpacity
          style={[styles.nextBtn, !canContinue && styles.nextBtnDisabled]}
          onPress={handleNext}
          disabled={!canContinue}
          accessibilityRole="button"
          accessibilityLabel="Tiếp tục"
        >
          <Text
            style={[
              styles.nextBtnText,
              !canContinue && styles.nextBtnTextDisabled,
            ]}
          >
            Tiếp
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 24 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.stepLabel}>BƯỚC 2 TRÊN 3</Text>
        <Text style={styles.title}>Nhập thông tin</Text>
        <Text style={styles.subtitle}>
          Thêm bé đầu tiên của bạn. Bạn có thể thêm nhiều bé hơn trong phần cài
          đặt hồ sơ sau này.
        </Text>

        {/* Input Group */}
        <View style={styles.inputGroup}>
          {/* Tên bé */}
          <View style={styles.inputRow}>
            <TextInput
              style={styles.textInput}
              placeholder="Tên bé nhà bạn"
              placeholderTextColor={Colors.parent.textMuted}
              value={name}
              onChangeText={setName}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
              autoFocus
              accessibilityLabel="Tên bé"
            />
          </View>

          <View style={styles.divider} />

          {/* Ngày sinh */}
          <TouchableOpacity
            style={styles.inputRow}
            onPress={() => {
              Keyboard.dismiss();
              setIsCalendarVisible(true);
            }}
            accessibilityRole="button"
            accessibilityLabel="Chọn ngày sinh bé"
          >
            <Text style={styles.rowLabel}>Ngày sinh bé</Text>
            <View style={styles.valueRow}>
              <Text
                style={[
                  styles.valueText,
                  !birthday && { color: Colors.parent.textMuted },
                ]}
              >
                {birthday
                  ? format(birthday, "dd/MM/yyyy", { locale: vi })
                  : "Chọn ngày sinh"}
              </Text>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={Colors.parent.textMuted}
              />
            </View>
          </TouchableOpacity>
          <View style={styles.divider} />
          <View style={styles.aliasGroup}>
            <Text style={styles.rowLabel}>Bé gọi bạn là</Text>
            <TextInput
              style={styles.aliasInput}
              placeholder="Ví dụ: Mẹ, Ba, Bố Bi"
              placeholderTextColor={Colors.parent.textMuted}
              value={parentAlias}
              onChangeText={setParentAlias}
              maxLength={40}
              returnKeyType="done"
              onSubmitEditing={Keyboard.dismiss}
              accessibilityLabel="Bé gọi bạn là"
            />
          </View>
        </View>
      </ScrollView>

      <DatePickerModal
        visible={isCalendarVisible}
        onClose={() => setIsCalendarVisible(false)}
        selectedDate={birthday}
        onSelectDate={setBirthday}
        minYear={2008}
        maxYear={new Date().getFullYear()}
        title="Chọn Năm Sinh Bé"
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F3F4F6",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  nextBtn: {
    backgroundColor: Colors.parent.secondary,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  nextBtnDisabled: {
    backgroundColor: "#D1D5DB",
  },
  nextBtnText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "600",
  },
  nextBtnTextDisabled: {
    color: "#9CA3AF",
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  stepLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: Colors.parent.textMuted,
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#000",
    lineHeight: 36,
    marginBottom: 14,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.parent.textMuted,
    lineHeight: 22,
    marginBottom: 32,
  },
  inputGroup: {
    backgroundColor: "#FFF",
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: Colors.parent.secondary,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    height: 56,
    paddingHorizontal: 16,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: "#1E293B",
    height: "100%",
  },
  aliasGroup: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  aliasInput: {
    minHeight: 44,
    fontSize: 16,
    color: "#1E293B",
  },
  rowLabel: {
    fontSize: 16,
    color: "#1E293B",
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  valueText: {
    fontSize: 16,
    color: "#1E293B",
    marginRight: 4,
  },
  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginLeft: 16,
  },
});
